// node Arena/trials-test.cjs · inspect private libraries in the real street load order.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const ctx=vm.createContext({structuredClone});
ctx.window=ctx;
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
  if(file.startsWith('ui/'))break;
  vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
}
const A=ctx.Arena, {trials,skillLibrary:ordinary,trialDelivery:delivery}=A;
assert(trials && delivery && !A.libraryError,A.libraryError);
const signatures=()=>JSON.stringify([
  ...ordinary.abilities.map(b=>A.practice.skillSignature(b.id)),
  ...ordinary.combos.map(c=>A.practice.skillSignature('skill.'+c.id))
]);
const before=signatures(), decisions=JSON.stringify(A.artLibrary);
const live=A.create({mapId:'city-07',config:{mode:'growth',tier:5}});
live.move(1,0);live.step(2);live.move(0,0);
assert(live.remove(live.state.targets[0].id));
assert(live.place(live.state.player.x+120,live.state.player.y));
const snapshot=()=>JSON.stringify([live.state,live.config,live.tape()]);
const initial=snapshot(), targets=g=>Array.from(g.state.targets,t=>[t.x,t.y]);
const groups=trials.list();
assert(Object.isFrozen(groups));
assert.equal(new Set(groups.map(g=>g.id)).size,groups.length);
const find=id=>groups.find(g=>g.id===id);
for(const id of ['strata','windstep','metal','cinder'])assert(find(id) && !find(id).revision,id);
for(const id of ['rising','briar','tide','thunder'])assert(find(id)?.revision,id);
assert(!find('orb') && !find('drive') && !find('falling'));
assert.deepEqual(Array.from(find('rising').branches,b=>b.id),['rising','orb']);
const keys=row=>row.kind==='combo' ? 'skill.'+row.id : row.id;
let tested=0;
for(const group of groups){
  const {id,revision,branches}=group;
  assert.equal(branches[0].id,id);
  const main=trials.prepare(id);
  // Future studies may be ready for visual review before they have a
  // custom delivery. Keep them discoverable with an actionable reason.
  if(!revision && !delivery.has(id) && !A.arts[id]?.study?.strike){
    assert(!main.ok && !main.library && main.errors.length,id);
    assert.deepEqual(main.errors,branches[0].errors);
    continue;
  }
  assert(main.ok,id+' · '+main.errors.join(' / '));
  const {library}=main;
  assert.equal(library,trials.library(id));
  assert(library!==ordinary && Object.isFrozen(library) && Object.isFrozen(library.abilities) &&
    Object.isFrozen(library.combos) && Object.isFrozen(library.errors));
  assert.deepEqual([...library.errors],[]);
  const local=[...library.abilities,...library.combos].filter(row=>row.trial);
  assert.deepEqual(local.map(r=>r.id).sort(),Array.from(branches,b=>b.id).sort());
  for(const stable of [...ordinary.abilities,...ordinary.combos]){
    const projected=stable.kind==='combo' ? library.combo(stable.id) : library.ability(stable.id);
    if(!projected.trial)assert.equal(projected,stable);
    else {
      assert(revision && projected!==stable && !stable.trial);
      const {trial,family,revision:revised,...data}=projected;
      assert(trial && revised && family===id);
      assert.deepEqual(data,{...stable});
    }
  }
  for(const branch of branches){
    const key=branch.id,plan=trials.prepare(id,key);
    assert.deepEqual([...branch.errors],[],key);
    assert(plan.ok && plan.library===library && plan.id===id && plan.branchId===key);
    assert(plan.title===branch.title && plan.tier===branch.tier && plan.revision===revision);
    assert(Object.isFrozen(plan) && Object.isFrozen(plan.path) && Object.isFrozen(plan.slots));
    assert.equal(plan.slots.length,3);
    const row=plan.path.length===1 ? library.ability(key) : library.combo(key);
    assert(row.trial && row.family===id && row.revision===revision && row.studyId===key && Object.isFrozen(row));
    const expected=revision || !row.path ? row.path || [key] : A.artInputs.inspect(key).rows.map(r=>r.abilityId);
    assert.deepEqual([...plan.path],[...expected]);
    assert.deepEqual([...branch.path],[...plan.path]);
    assert.deepEqual([...plan.slots].slice(0,plan.path.length),[...plan.path]);
    if(!revision){
      assert(!A.practice.skillSignature(keys(row)) && !ordinary.ability(key) && !ordinary.combo(key));
      assert.equal(row.delivery,A.arts[key].study.strike?'strike':'trial');
    }
    const {game,dispose}=A.createTrial(live,plan);
    assert(game!==live && game.config.guided && game.config.mode==='free' && game.config.trialId===id);
    assert.equal(game.state.mapId,live.state.mapId);
    assert.deepEqual(targets(game),targets(live));
    assert.notEqual(game.state.targets[0],live.state.targets[0]);
    assert(game.library===library && A.libraryFor(game.config)===library);
    assert.equal(A.libraryFor({...game.config}),ordinary);
    assert(game.gate(keys(row)).ok && !game.state.practiceId);
    const remap=[plan.slots[2],plan.slots[0],plan.slots[1]];
    game.configure({slots:remap});
    assert.deepEqual([...game.config.slots],remap);
    assert(game.library===library && game.gate(keys(row)).ok);
    if(row.path){
      assert(library.matches(remap,plan.tier).includes(row));
      assert(!library.matches(remap,plan.tier-1).includes(row));
      assert(A.learnedCombos(game.config).includes(row));
    }
    assert(!game.practice('briar'));
    assert.throws(()=>A.validateTape(JSON.parse(JSON.stringify(game.tape()))));
    dispose();dispose();
    assert(!game.press(0));
    tested++;
  }
}
assert.deepEqual([...trials.prepare('cinder','cinderjump').slots],['cindercoat','jump','dash']);
assert.deepEqual([...trials.prepare('metal','metalform').slots],['metalform','attack','dash']);
assert.deepEqual([...trials.prepare('metal','metalcut').path],['metalform','dash','attack']);
// The airborne cut and its opener can be tried together at K3. The
// independent ground rush keeps its own K4 requirement.
for (const [id,tier] of [['metal',3],['metalform',3],['metalstrike',3],['metalcut',4]]) {
  const plan=trials.prepare('metal',id);
  assert.equal(plan.tier,tier,id);
  assert.equal(A.arts[id].tier,tier,id);
  assert.equal(A.artInputs.inspect(id).status,'complete',id);
  assert(A.arts[id].scale.startsWith('K'+tier+' '),id);
}
assert.equal(find('metal').tier,A.tierGuide.disciplines.find(d=>d.id==='metal').finisherTier);
assert.deepEqual([...trials.prepare('cinder','cinderdash').path],['cindercoat','dash']);

// A pending selection and a revised stable ID can coexist in two games.
// Neither the approval-only game nor a copied config acquires their gates.
{
  const revision=A.createTrial(live,trials.prepare('rising','orb'));
  const pending=A.createTrial(live,trials.prepare('metal','metalform'));
  const plain=A.create({config:{guided:true,slots:['orb','attack','dash'],tier:3}});
  for(const g of [revision.game,pending.game,plain]){assert(g.press(0));g.step();}
  assert.equal(revision.game.state.sequence.id,'orb');
  assert.equal(plain.state.sequence.id,'orb');
  assert(revision.game.state.sequence.trial && !plain.state.sequence.trial);
  assert.equal(pending.game.state.sequence.id,'metalform');
  assert(pending.game.state.sequence.trial && !revision.game.library.ability('metalform'));
  pending.dispose();
  assert(revision.game.state.sequence.trial && !revision.game.state.paused);
  revision.dispose();
}

// A missing source or hook invalidates its own dependants only. The menu
// and click-time plan agree and never quietly replace the requested cut.
function unavailable(id,branch,reason){
  const plan=trials.prepare(id,branch);
  assert(!plan.ok && !plan.library && plan.errors.length);
  assert.deepEqual([...plan.slots],[null,null,null]);
  assert.match(plan.errors.join(' / '),reason);
  assert.throws(()=>A.createTrial(live,plan));
  const entry=trials.list().find(f=>f.id===id)?.branches.find(b=>b.id===branch);
  if(entry)assert.deepEqual(entry.errors,plan.errors);
}
for(const id of [null,'__proto__','constructor','unknown','../metal']){
  unavailable(id,id,/找不到/);
  assert.equal(trials.library(id),undefined);
}
unavailable('strata','metalform',/分支/);
for(const hook of ['has','advance','input','offer','step','reset','revise','fallback']){
  A.trialDelivery={...delivery,[hook]:undefined};
  unavailable('metal','metal',new RegExp('判定处理器.*'+hook));
  assert(trials.prepare('tide').ok);
}
A.trialDelivery=undefined;
unavailable('strata','stratalift',/判定处理器/);
assert(trials.prepare('rising','orb').ok);
A.trialDelivery={...delivery,has:key=>key!=='stratalift' && delivery.has(key)};
unavailable('strata','strata',/stratalift/);
unavailable('strata','stratalift',/判定处理器/);
const partial=trials.prepare('strata','stratabreak');
assert(partial.ok && partial.library.ability('stratabreak') && !partial.library.combo('strata'));
assert(!partial.library.ability('stratalift') && partial.library.errors.length);
A.trialDelivery={...delivery,has:key=>key!=='cinderjump' && delivery.has(key)};
unavailable('cinder','cinder',/cinderjump/);
assert(trials.prepare('cinder','cinderstrike').ok);
A.trialDelivery=delivery;
const {fire,performance}=A;
A.fire=undefined;
unavailable('cinder','cindercoat',/火焰图层/);
assert(trials.prepare('metal').ok);
A.fire=fire;
A.performance={...performance,grip:undefined};
unavailable('metal','metalform',/持刀/);
assert(trials.prepare('windstep').ok);
A.performance={...performance,frame:()=>({q:[NaN]})};
unavailable('windstep','windstepbase',/演出动作/);
A.performance=performance;
const {metalcut,stratalift,thunderseed}=A.arts;
A.arts.metalcut={...metalcut,layers:metalcut.layers.slice(1)};
unavailable('metal','metalcut',/特效图层/);
delete A.arts.metalcut;
unavailable('metal','metalcut',/metalcut/);
assert(trials.prepare('metal').ok && trials.prepare('metal','metalstrike').ok);
assert.equal(A.artInputs.inspect('metal').status,'invalid');
A.arts.metalcut=metalcut;
delete A.arts.stratalift;
unavailable('strata','strata',/stratalift/);
assert(trials.prepare('strata','stratabreak').ok);
A.arts.stratalift=stratalift;
A.arts.thunderseed={...thunderseed,layers:[]};
unavailable('thunder','thunder',/thunderseed/);
assert(trials.prepare('thunder','thunderfall').ok);
A.arts.thunderseed=thunderseed;
assert(trials.prepare('strata').ok && trials.prepare('cinder').ok && trials.prepare('thunder').ok);
assert.equal(A.skillLibrary,ordinary);
assert.equal(signatures(),before);
assert.equal(JSON.stringify(A.artLibrary),decisions);
assert.equal(snapshot(),initial);
console.log('Arena trials OK · '+tested+' cuts, private remapping, revision isolation, handler and fallback diagnostics, stable approvals and replay signatures.');
