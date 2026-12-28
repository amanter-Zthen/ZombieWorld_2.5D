// node Arena/trials-test.cjs · inspect private libraries in the real street load order.
'use strict';
const assert=require('node:assert/strict');
const {loadFixture:load,loadLive}=require('./fixture-catalog.cjs');
// Recreate the seven-decision queue with its four later authored families.
// Omit subsequent studies in this historical VM before pose compilation.
const later=new Set();
const A=load(rows=>{
  for(const row of rows.slice(11))for(const id of [row.id,...(row.linked||[])])later.add(id);
  rows.splice(7);
  for(const row of rows){
    delete row.acceptedRevision;
    row.pendingRevision=['rising','briar','tide','thunder'].includes(row.id);
  }
},null,api=>{for(const id of later)delete api.arts[id];});
const {trials,skillLibrary:ordinary,trialDelivery:delivery}=A;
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
assert.equal(trials.prepare('windstep').library.ability('windstepbase').airStep,true);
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

// Raise the real K3 trial config before remapping and retrying. The captured
// tier belongs to the formed saber. Dismissal uses the same slot and skill.
const saberPlan=trials.prepare('metal','metalform');
assert.deepEqual(Array.from(find('metal').branches,b=>b.id).sort(),
  ['metal','metalcut','metalform','metalstrike']);
for(const tier of [3,4,5]){
  const {game:g,dispose}=A.createTrial(live,saberPlan);
  const slots=[...saberPlan.slots].reverse(),key=slots.indexOf('metalform');
  g.configure({tier,slots,focus:true});
  assert.equal(g.gate('skill.metalcut').ok,tier>=4);
  const s=g.reset({keepTargets:true}),p=s.player,origin=[p.x,p.y,p.z];
  assert.equal(g.config.tier,tier);
  assert.equal(g.library,saberPlan.library);
  assert.deepEqual([...g.config.slots],slots);
  const rooted=()=>{
    assert.deepEqual([p.x,p.y,p.z],origin);
    assert.equal(s.clock,s.tick);
    assert.equal(g.offer()?.rate??1,1);
    if(s.sequence)assert.equal(s.sequence.metalTier,tier);
  };
  g.move(1,0);
  assert(g.press(key));
  for(let t=0;t<=60;t++){
    if(t===18)g.move(0,1);
    if(t===42)assert(!g.press(key),'a repeated input cannot interrupt the draw');
    g.step();rooted();
    if(t<60)assert.equal(s.sequence.t,t);
    assert.equal(!!s.saber,t>=40,'grant at local formation tick 40');
  }
  assert(!s.practiceCast && !s.sequence);
  assert.equal(s.saber.tier,tier);
  assert.equal(s.saber.since,41);
  assert.equal(s.saber.until-s.saber.since,1200);

  // Moving the equipped slot while paused keeps the same weapon and clock.
  const next=tier===5?3:tier+1,held=s.saber;
  g.pause(true);
  g.configure({tier:next,slots:['dash','metalform','attack']});
  assert(!g.press(1));g.step(1200);
  assert.equal(s.tick,61);assert.equal(s.saber,held);
  g.pause(false);assert(g.press(1));
  for(let t=0;t<=38;t++){
    if(t===12 || t===32)assert(!g.press(1));
    g.step();rooted();
    assert(!g.offer());
    if(t<38){
      const q=s.sequence;
      assert(q.dismiss && q.variant===3 && q.id==='metalform');
      assert.equal(q.t,t);
      assert.equal(!!q.saber,t<28);
    }
    assert.equal(!!s.saber,t<28);
    assert.equal(!!s.saberBreak,t>=28);
  }
  const event=s.saberBreak;
  assert(event.manual && event.tier===tier && event.at===s.tick-10);
  assert.deepEqual([event.x,event.y,event.z],origin);
  assert(!s.practiceCast && !s.hits && !s.events.some(e=>e.type==='route'));
  g.step(27);
  assert(p.y>origin[1] && s.saberBreak===event);
  assert.deepEqual([event.x,event.y,event.z],origin);
  g.step();assert(!s.saberBreak);
  g.move(0,0);g.reset();
  assert.equal(g.config.tier,next);
  assert(g.press(1));g.step(41);
  assert.equal(g.state.saber.tier,next);
  assert(!g.state.sequence.dismiss);
  assert.equal(g.tape().commands.length,0);
  assert.throws(()=>A.validateTape(g.tape()));
  dispose();
  assert(!g.state.saber && !g.state.saberBreak && !g.press(1));
  assert.equal(snapshot(),initial);
}

// A K3 setup plan can also try the K4 rush after raising the trial tier.
// Test the real binding order for a fresh draw and a retained saber. The
// latter has only two new inputs, so it never buys a third-key slowdown.
for(const retained of [false,true])for(const commit of [false,true]){
  const {game:g,dispose}=A.createTrial(live,saberPlan),s=g.state;
  for(const t of s.targets.slice())assert(g.remove(t.id));
  const x=s.player.x,tier=retained?5:4;
  g.configure({tier,focus:true,slots:['attack','metalform','dash']});
  assert(g.gate('skill.metalcut').ok);
  g.move(1,0);assert(g.press(1));
  if(!retained)assert(g.press(2));
  for(let t=0;t<60;t++){
    g.step();
    assert.equal(s.sequence.id,'metalform');
    assert.equal(s.sequence.metalTier,tier);
    assert.equal(s.player.x,x);
    assert.equal(s.tick,s.clock);
    assert.equal(g.offer()?.rate??1,1);
  }
  g.move(0,0);g.step();
  if(retained)assert(g.press(2));
  for(let i=0;i<60 && !g.offer();i++)g.step();
  const prompt=g.offer();
  assert.deepEqual([...prompt.keys],[0]);
  assert.equal(prompt.rate<1,!retained);
  g.step(prompt.left-1);
  if(commit)assert(g.press(0));
  for(let i=0;i<180 && (s.practiceCast || s.action || s.queue.length);i++)g.step();
  assert(!s.practiceCast && !s.action && !s.queue.length);
  const rush=A.motionById('motion.rush').distance;
  const expected=rush*(commit?2:1);
  assert(Math.abs(s.player.x-x-expected)<1e-6,
    `${retained?'held':'fresh'} ${commit?'cut':'dash'} travelled ${s.player.x-x}, expected ${expected}`);
  assert.equal(s.saber.tier,tier);
  assert.equal(s.events.filter(e=>e.type==='route' && e.routeId==='skill.metalcut').length,commit?1:0);
  if(retained)assert.equal(s.tick,s.clock);
  dispose();
  assert.equal(snapshot(),initial);
}

// Interrupt both sides of the draw and stab markers. Exercise both
// unequipping in the current trial and returning directly to the street.
for(const elapsed of [40,41,61+28,61+29])for(const unequip of [false,true]){
  const {game:g,dispose}=A.createTrial(live,saberPlan);
  assert(g.press(0));g.step(Math.min(elapsed,61));
  if(elapsed>61){assert(g.press(0));g.step(elapsed-61);}
  if(unequip){
    g.configure({slots:[null,'attack','dash']});g.step(80);
    assert(!g.state.practiceCast && !g.state.saber && !g.state.saberBreak);
    g.configure({slots:saberPlan.slots});
    assert(g.press(0));g.step(41);
    assert(g.state.saber && !g.state.sequence.dismiss);
  }
  dispose();
  assert(!g.state.sequence && !g.state.saber && !g.state.saberBreak);
  assert.equal(snapshot(),initial);
}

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
for(const hook of ['has','advance','input','offer','step','reset','revise','fallback','stateFor','releaseFrame']){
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
const waterAt=A.arts.tidecall.waterAt;
delete A.arts.tidecall.waterAt;
unavailable('tide','tidecall',/修订水流轨迹/);
unavailable('tide','tide',/tidecall/);
assert(ordinary.ability('tidecall') && ordinary.combo('tide'));
A.arts.tidecall.waterAt=waterAt;
assert(trials.prepare('strata').ok && trials.prepare('cinder').ok && trials.prepare('thunder').ok);
assert.equal(A.skillLibrary,ordinary);
assert.equal(signatures(),before);
assert.equal(JSON.stringify(A.artLibrary),decisions);
assert.equal(snapshot(),initial);

// Verify the real decision file independently of the historical queue.
// Every promoted cut runs on ordinary slots with the same input edges,
// body, active effect and target clocks as the temporary version.
const released=loadLive(),book=released.skillLibrary,baseline=load();
assert.deepEqual([...book.errors],[]);
const windAdmitted=released.artLibrary.some(r=>r.id==='windstep');
if(windAdmitted){
  assert.equal(book.ability('windstepbase').airStep,true);
  assert.deepEqual([...book.combo('windstep').path],['jump','windstepbase','attack']);
  assert.equal(book.ability('windstepbase').tier,3);
}
assert.deepEqual(Array.from(baseline.trials.list(),g=>g.id),windAdmitted?[]:['windstep']);
assert.equal(JSON.stringify(released.artLibrary),JSON.stringify(baseline.artLibrary));
assert.equal(JSON.stringify(book),JSON.stringify(baseline.skillLibrary));
for(const row of [...book.combos,...book.abilities]){
  assert.equal(released.practice.skillSignature(keys(row)),baseline.practice.skillSignature(keys(row)),row.id);
}
// Withhold decision 26 in a separate page. The same cut must return to
// private review and borrow the original kiln single without a duplicate.
{
  const previous=load(rows=>rows.splice(25)),prior=previous.skillLibrary;
  assert.equal(JSON.stringify(previous.artLibrary),JSON.stringify(released.artLibrary.slice(0,25)));
  const stable=[...prior.abilities,...prior.combos];
  assert.equal(stable.length,41);
  for(const row of stable){
    const key=keys(row);
    assert.equal(released.practice.skillSignature(key),previous.practice.skillSignature(key),key);
  }
  const plan=previous.trials.prepare('updraft');
  assert(plan.ok && plan.library.combo('updraft').trial && !prior.combo('updraft'));
  assert.equal(plan.library.ability('kiln'),prior.ability('kiln'));
  assert.deepEqual([...plan.path],[...book.combo('updraft').path]);
  assert(!released.trials.prepare('updraft').ok && !released.trials.library('updraft'));
  assert(!released.trials.list().some(group=>group.id==='updraft'));
  assert(!previous.practice.skillSignature('skill.updraft') && released.practice.skillSignature('skill.updraft'));
}
// A prototype can keep both trial base declarations as one base graduates.
// Reuse the admitted object and keep its private partner out of normal kits.
{
  const plan=released.trials.prepare('sunfall');
  assert(plan.ok && plan.tier===5,plan.errors.join(' / '));
  assert.deepEqual([...released.arts.sunfall.plan.trialBases],['emberwheel','geyser']);
  assert.deepEqual([...plan.path],['kiln','emberwheel','geyser']);
  assert.equal(plan.library.ability('geyser'),book.ability('geyser'));
  assert.equal(plan.library.ability('kiln'),book.ability('kiln'));
  assert.equal(plan.library.combo('updraft'),book.combo('updraft'));
  assert(plan.library.ability('emberwheel').trial && plan.library.combo('sunfall').trial);
  const {game,dispose}=released.createTrial(released.create(),plan);
  game.configure({slots:['geyser','kiln','emberwheel']});
  assert(game.press(1) && game.press(2) && game.press(0));
  assert.equal(game.state.history.at(-1).routeId,'skill.sunfall');
  game.step(300);
  assert(!game.state.practiceCast && !game.state.sequence);
  dispose();
  assert(!book.combo('sunfall') && !book.ability('emberwheel') && !book.ability('geyser').trial);
}
// Exercise the full page independently of any curated review order. A draft
// can import approved inputs, but only its own actions enter its private library.
for(const family of released.trials.list())for(const branch of family.branches){
  const plan=released.trials.prepare(family.id,branch.id),id=branch.targetId||branch.id;
  assert(plan.ok,branch.id+' · '+plan.errors.join(' / '));
  assert.notEqual(plan.library,book);
  const row=plan.library.combo(id)||plan.library.ability(id);
  assert(row?.trial&&row.family===family.id,branch.id);
  assert.deepEqual([...plan.path],[...(row.path||[id])]);
  if(!family.revision)assert(!book.combo(id)&&!book.ability(id),id+' leaked into ordinary play');
}
assert.deepEqual(Array.from(released.practice.list,r=>r.id),Array.from(A.practice.list,r=>r.id));
const older=rows=>rows.filter(r=>!later.has(r.ownerId??r.id));
assert.deepEqual([older(released.artLibrary).length,older(book.combos).length,older(book.abilities).length],
  windAdmitted?[11,15,12]:[10,14,11]);
// The full page must also resolve every later declaration under its owner.
for(const row of released.artLibrary.slice(11)){
  for(const a of row.abilities)assert.equal(book.ability(a.id)?.ownerId,row.id);
  if(row.kind==='combo')for(const c of [row,...(row.combos||[])])
    assert.equal(book.combo(c.id)?.ownerId,row.id);
}
const terminal=g=>{
  const s=g.state,q=s.sequence,p=s.player;
  return JSON.stringify([s.clock,s.tick,s.hits,s.stop,p.x,p.y,p.z,s.practiceCast?.id,q?.id,q?.t,q?.trial,
    s.saber?.until,s.coat?.until,s.tails?.map(t=>[t.sequence.id,t.sequence.t]),
    s.targets.map(t=>[t.x,t.y,t.z,t.stun,t.flash])]);
};
let promoted=0;
const start=A.create({mapId:'city-07'});
for(const family of groups)for(const b of family.branches){
  const row=book.combo(b.id) || book.ability(b.id);
  if(!row || row.delivery!=='authored' && !row.acceptedRevision)continue;
  assert(!row.trial && row.studyId===b.id && row.tier===b.tier && Object.isFrozen(row));
  assert.equal(row.ownerId,b.id==='orb'?'orb':family.id);
  assert.equal(row.acceptedRevision,family.revision?1:0);
  assert(!released.trials.prepare(family.id,b.id).ok);
  assert.equal(released.trials.library(family.id),undefined);
  const plan=trials.prepare(family.id,b.id),{game:old,dispose}=A.createTrial(start,plan);
  const slots=[plan.slots[2],plan.slots[0],plan.slots[1]];
  const game=released.create({mapId:'city-07',config:{mode:'free',guided:true,tier:b.tier,slots}});
  old.configure({slots});
  assert(game.library===book && game.gate(keys(row)).ok && !game.config.trialId && !game.state.practiceId);
  assert.deepEqual([...(row.path || [row.id])],[...b.path]);
  for(const press of b.path){
    const key=slots.indexOf(press);
    assert(old.press(key) && game.press(key),b.id+' · '+press);
  }
  let free;
  for(let t=0;t<630;t++){
    game.step();old.step();
    if(!free && !game.state.practiceCast && !game.state.action)free=t+1;
    if(t%10===0 || t+1===free)assert.equal(terminal(game),terminal(old),b.id+' · '+t);
  }
  assert(free,b.id);
  const tape=JSON.parse(JSON.stringify(game.tape()));
  assert(tape.rules.startsWith('[13,') && tape.skills[keys(row)]);
  const replay=released.create();
  replay.replay(tape);replay.step(tape.duration);
  assert.equal(terminal(replay),terminal(game),b.id+' playback');
  dispose();
  promoted++;
}
assert.equal(promoted,windAdmitted?23:21);

// Both wood routes share the same native opener. The second key decides
// which one fires, and omitting it must preserve the entire physical dash.
{
  const previous=load(rows=>rows.splice(rows.findIndex(r=>r.id==='rootrun'),1));
  const plan=previous.trials.prepare('rootrun');
  assert(plan.ok && plan.library.ability('reed')===previous.skillLibrary.ability('reed'));
  assert(!released.trials.prepare('rootrun').ok);
  for(const rush of [0,100])for(const [second,route] of [[0,'skill.rootrun'],[2,'skill.briar'],[null,null]]){
    const config={mode:'free',guided:true,tier:3,slots:['reed','dash','briarbind'],weights:{rush,slide:100-rush}};
    const {game:preview,dispose}=previous.createTrial(previous.create({mapId:'city-07'}),plan);
    const live=released.create({mapId:'city-07',config});
    preview.configure(config);
    for(const game of [preview,live]){
      const s=game.state;
      for(const target of [...s.targets])assert(game.remove(target.id));
      const start=s.player.x;
      assert(game.press(1));
      for(let t=0;t<60 && !game.offer();t++)game.step();
      assert.deepEqual([...game.offer().keys].sort(),[0,2]);
      assert.equal(game.offer().rate,1);
      if(route)assert(game.press(second));
      game.step(200);
      assert.deepEqual(Array.from(s.events.filter(e=>e.type==='route'),e=>e.routeId),route?[route]:[]);
      if(!route){
        const motion=released.motionById(rush?'motion.rush':'motion.slide');
        assert(Math.abs(s.player.x-start-motion.distance)<1e-6);
      }
    }
    assert.equal(terminal(live),terminal(preview));
    dispose();
  }
}

// A new comparison never erases a previously accepted revision. Exercise
// a standalone, a family with overridden keys and a reference to a solo.
const revised=load(rows=>{
  for(const row of rows)if(['orb','metal','briar'].includes(row.id))row.pendingRevision=true;
});
for(const [group,key] of [['orb','orb'],['metal','metalcut'],['briar','briarbind']]){
  const plan=revised.trials.prepare(group,key),ordinary=revised.skillLibrary;
  assert(plan.ok && plan.revision);
  const candidate=plan.library.combo(key) || plan.library.ability(key), stable=ordinary.combo(key) || ordinary.ability(key);
  assert(candidate.trial && candidate.revision && !stable.trial);
  assert.equal(candidate.acceptedRevision,stable.acceptedRevision);
  assert.equal(stable.acceptedRevision,group==='metal'?0:1);
  assert.deepEqual([...plan.path],[...(stable.path || [key])]);
}

// Break one authored dependency after loading the adapter. A partial
// snapshot must still expose unrelated healthy branches and controls.
function broken(edit,damage,rejected,survivors,reason){
  const api=load(edit,damage),lib=api.skillLibrary;
  assert(api.libraryError && lib.errors.length);
  assert.match(lib.errors.join(' / '),reason);
  for(const key of rejected)assert(!lib.combo(key) && !lib.ability(key),key);
  for(const key of survivors)assert(lib.combo(key) || lib.ability(key),key);
  assert(lib.combo('rising') && lib.ability('orb') && lib.combo('drive'));
}
broken(null,a=>{delete a.arts.metalcut;},['metalcut'],['metal','metalstrike','metalform'],/metalcut/);
broken(null,a=>{a.trialDelivery=undefined;},['metalform','cinder','stratalift'],['tide'],/判定处理器/);
broken(null,a=>{a.trialDelivery={...a.trialDelivery,advance:null};},['metal','stratalift'],['tidecall'],/advance/);
broken(null,a=>{a.trialDelivery={...a.trialDelivery,heldOpener:null};},['metal','cindercoat'],['strata'],/heldOpener/);
broken(null,a=>{a.trialDelivery={...a.trialDelivery,has:id=>id!=='cinderjump'};},
  ['cinder','cinderjump'],['cindercoat','cinderstrike','cinderdash'],/衔接分支 cinderjump/);
broken(null,a=>{delete a.arts.stratalift;},['strata','stratalift'],['stratabreak'],/stratalift/);
broken(null,a=>{delete a.arts.tidecall.waterAt;},['tidecall','tide'],['metal'],/修订水流轨迹/);
broken(null,a=>{delete a.arts.tide.frontAt;},['tide'],['tidecall'],/水系前沿轨迹/);
const metal=edit=>rows=>edit(rows.find(r=>r.id==='metal'));
broken(metal(m=>{m.abilities[0].state='coat';}),null,
  ['metal','metalform','metalstrike','metalcut'],['cinder'],/起手状态/);
broken(metal(m=>{m.combos[1].path=['metalform','attack','dash'];}),null,
  ['metalcut'],['metal','metalstrike'],/顺序不符/);
broken(metal(m=>{m.combos[1].path=m.path;}),null,['metalcut'],['metal','metalstrike'],/按键顺序重复/);
broken(metal(m=>{m.combos[0].tier=0;}),null,['metalstrike'],['metal','metalcut'],/关联连招/);
broken(metal(m=>{m.combos[1].id='cinder';}),null,['metalcut'],['cinder','cinderjump','metal'],/标识重复/);
if(windAdmitted)broken(null,a=>{delete a.arts.windstepbase.second;},['windstep','windstepbase'],['metal'],/二次腾空/);

// Match one review decision to one requested action, retaining family
// navigation (including shared sources) outside the ten-button queue.
const order=['orb','rising','briarbind','stratalift','metalform','metalcut','cindercoat','cinderjump','tide','windstep'];
const ids=batch=>Array.from(batch.items,item=>item.branchId);
if(windAdmitted){
  const empty=baseline.trials.batch();
  assert.deepEqual([empty.total,empty.page,empty.pages,empty.items.length],[0,0,0,0]);
  const families=['orb','rising','briar','strata','metal','cinder','tide','windstep'];
  const M=load(rows=>{for(const row of rows)row.pendingRevision=families.includes(row.id);});
  const review=M.trials,menu=review.list(),street=M.create(),stable=M.skillLibrary;
  const state=()=>JSON.stringify([street.state,street.config,street.tape(),M.artLibrary]);
  const original=state();
  assert.deepEqual([menu.length,menu.flatMap(f=>f.branches).length,review.batch().total],[8,21,20]);
  assert(review.prepare('rising','orb').ok);
  const earlier=trials.batch(); // shared orb is only an import here
  for(let page=0;page<earlier.pages;page++)assert(!ids(trials.batch({page})).includes('orb'));
  const first=review.batch({order,page:1});
  assert.deepEqual([first.total,first.page,first.pages],[10,0,1]);
  assert.deepEqual(ids(first),order);
  assert.equal(first.items[0].familyId,'orb');
  M.reviewOrder=Object.freeze([...order,'metalcut','missing-script','metalstrike']);
  assert.deepEqual(ids(review.batch({page:-1})),order);
  const last=review.batch({page:7});
  assert.deepEqual([last.total,last.page,last.pages],[12,1,2]);
  assert.deepEqual(ids(last),['missing-script','metalstrike']);
  assert.match(last.items[0].errors.join(),/找不到/);
  assert(!last.items[1].errors.length && !review.prepare('missing-script').ok);
  assert.equal(review.batch({order:[]}).total,0);
  for(const item of first.items){
    const {familyId,branchId}=item,plan=review.prepare(familyId,branchId);
    assert(plan.ok && item.revision && !item.errors.length && plan.library!==stable,branchId);
    assert.deepEqual([...item.path],[...plan.path]);
    const {game,dispose}=M.createTrial(street,plan);
    game.configure({slots:[...plan.slots].reverse()});
    for(const key of plan.path)assert(game.press(game.config.slots.indexOf(key)));
    const s=game.state;
    for(let i=0;i<600 && s.sequence?.id!==branchId;i++)game.step();
    assert.equal(s.sequence?.id,branchId);
    game.step(600);
    assert(!s.practiceCast && !s.sequence);
    dispose();
    assert.equal(M.skillLibrary,stable);
    assert.equal(state(),original);
  }
  delete M.arts.metalcut;
  const broken=review.batch({order}).items.filter(item=>item.errors.length);
  assert.deepEqual(Array.from(broken,item=>item.branchId),['metalcut']);
  assert.equal(broken[0].tier,stable.combo('metalcut').tier);
  assert.deepEqual(broken[0].path,stable.combo('metalcut').path);
  assert.deepEqual(broken[0].errors,review.prepare('metal','metalcut').errors);
  assert.equal(review.prepare('metal','metalform').library.combo('metalcut'),stable.combo('metalcut'));
}
// Feed synthetic source through the normal input, pose and study compilers.
function strike(api,id,basic,ready=1){
  const title='试招'+id,element=basic?.element || 'E-03',tier=basic?.tier || 2;
  const inputSources=basic ? [{key:1,ability:basic.id,detail:'借用单招'},{key:2,branch:'rush',detail:'位移'}] :
    [{key:1,single:id,tier,detail:'独立起手'}];
  const inputs=basic?[[1,basic.name,0],[2,'位移',16]]:[[1,title,0]];
  api.arts[id]={id,title,tier,element,kind:basic?'combo':'single',ready,inputSources,
    idea:'落地出拳',scale:'近身',poseNote:'起跳后沉肩',
    study:{inputs,beats:[[0,'起步'],[16,'起跳'],[32,'落拳'],[52,'收势']],
      x:[[0,360],[16,402],[32,435],[52,435]],z:[[0,0],[16,0],[23,12],[30,0],[52,0]],
      join:26,contact:32,peak:33,fade:45,end:52,hold:2,dust:[],
      strike:'punch',tint:'#bada55',response:{push:8,span:14,lift:0,hang:0}},
    poses(h){return [h.ready(0),h.load(16),h.push(33),h.ready(52)];},
    layers:[{id:'step',name:'步痕',at:16}],draw(){}};
}
if(windAdmitted){
  const incompatible=['metalform','stratalift','stratabreak','cindercoat','windstepbase'];
  const B=load(null,null,api=>{
    for(const key of [...incompatible,'orb','tidecall'])strike(api,'test-'+key,book.ability(key),2);
    for(let i=25;i>0;i--)strike(api,'fresh-'+String(i).padStart(2,'0'));
    strike(api,'unattached');api.arts.unattached.parent='metal';
    strike(api,'bad-import',book.ability('tidecall'));
    const bad=api.arts['bad-import'];
    bad.inputSources[0]={key:1,single:'fresh-01',tier:2,detail:'误把独立草稿当作自己的子招'};
    bad.study.inputs[0][1]=api.arts['fresh-01'].title;
  });
  const {trials:q,arts,skillLibrary:stable}=B;
  let scans=0,samples=0;
  const performance=B.performance;
  B.performance={...performance,frame(...args){samples++;return performance.frame(...args);}};
  B.arts=new Proxy(arts,{ownKeys(table){scans++;return Reflect.ownKeys(table);}});
  const page=q.batch({page:1});
  B.arts=arts;
  B.performance=performance;
  assert.equal(scans,1,'one registry scan per batch');
  assert.equal(samples,10,'only the ten visible standalone studies need validation');
  assert.deepEqual([page.total,page.pages,ids(page)[0],ids(page).at(-1)],[34,4,'fresh-10','fresh-19']);
  const [bad,good]=q.batch({order:['bad-import','fresh-01']}).items;
  assert(bad.errors.length && !good.errors.length && good.familyId==='fresh-01');
  const orphan=q.batch({order:['unattached']}).items[0];
  assert.equal(orphan.familyId,'metal');
  assert.match(orphan.errors.join(),/独立草稿.*修订/);
  assert(!q.prepare('metal','unattached').ok && !q.library('metal'));
  for(const key of incompatible){
    const id='test-'+key,plan=q.prepare(id);
    assert.equal(B.artInputs.inspectCut(id).status,'complete');
    assert(!plan.ok && !plan.library,id);
    assert.match(plan.errors.join(),/判定处理器/);
    assert.deepEqual(q.batch({order:[id]}).items[0].errors,plan.errors);
  }
  const street=B.create();
  for(const id of ['fresh-01','test-orb','test-tidecall']){
    const {tier,element}=arts[id],path=[...q.prepare(id).path];
    arts[id].plan=B.authoring.template({id,tier,element,path,contact:{strike:'punch',at:32},release:52});
    const plan=q.prepare(id);
    assert(plan.ok,plan.errors.join());
    const {game,dispose}=B.createTrial(street,plan);
    game.configure({slots:[...plan.slots].reverse()});
    for(const key of path)assert(game.press(game.config.slots.indexOf(key)));
    game.step(30);
    assert.equal(game.state.sequence.id,id);
    dispose();
    arts[id].plan.contact.at++;
    assert(!q.prepare(id).ok && !q.library(id));
    assert(q.prepare('fresh-02').ok && !stable.ability(id) && !stable.combo(id));
    arts[id].plan.contact.at--;
  }
  const before=q.prepare('test-tidecall'),source=arts.tidecall;
  delete arts.tidecall;
  assert.match(q.prepare('test-tidecall').errors.join(),/tidecall/);
  assert(!q.library('test-tidecall') && q.prepare('test-orb').ok);
  arts.tidecall=source;
  assert.equal(q.library('test-tidecall'),before.library);
  assert.equal(B.skillLibrary,stable);
  B.revisions=[{id:'fresh-01',revises:'briarbind',ready:1,change(){}}];
  const duplicate=q.batch({order:['fresh-01']}).items[0];
  assert(duplicate.errors.length);
  assert.deepEqual(duplicate.errors,q.prepare('fresh-01').errors);
}

// Two drafts of a single approved action keep separate decisions. Render
// an actual trial between ordinary frames and observe the private draw.
{
  const R=load(),normal=R.arts.briarbind,stable=R.skillLibrary.ability('briarbind');
  R.revisions=[
    {id:'bind-b',revises:'briarbind',ready:2,change(base){base.study.contact++;}},
    {id:'bind-a',revises:'briarbind',ready:1,change(base){
      return {draw(c,...args){base.draw(c,...args);c.fillRect(12,34,56,78);}};
    }}
  ];
  const queue=R.trials.batch(),[a,b]=queue.items;
  assert.deepEqual(ids(queue),['bind-a','bind-b']);
  assert(a.revision && !a.errors.length && a.targetId==='briarbind' && b.errors.length);
  assert(!R.trials.library('bind-b') && !R.trials.prepare('bind-a','briarbind').ok);
  const plan=R.trials.prepare(a.familyId,a.branchId);
  assert(plan.ok && plan.targetId===a.targetId && plan.library===R.trials.library('bind-a'));
  const street=R.create({config:{guided:true,tier:a.tier,slots:plan.slots}});
  const {game,dispose}=R.createTrial(street,plan);
  let marks=0;
  const context=new Proxy({fillRect(...args){if(args.join()==='12,34,56,78')marks++;}},
    {get:(obj,key)=>obj[key] ?? (()=>({addColorStop(){},width:10}))});
  const canvas={width:960,height:540,getContext:()=>context};
  for(const g of [street,game]){
    assert(g.press(0));g.step(12);
    assert.equal(g.state.sequence.id,a.targetId);
    R.draw(canvas,g);
    assert.equal(marks>0,g===game);
    assert.equal(R.arts.briarbind,normal);
  }
  const drawn=marks;
  R.draw(canvas,street);
  assert.equal(marks,drawn);
  dispose();
  assert.equal(R.skillLibrary.ability('briarbind'),stable);
}
console.log('Arena trials OK · '+promoted+' ordinary promotions, '+tested+' staged cuts, ten-action batches, remapping, revision isolation, dependency diagnostics and replay.');
