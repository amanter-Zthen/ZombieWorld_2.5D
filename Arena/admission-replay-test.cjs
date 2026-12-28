// node Arena/admission-replay-test.cjs · isolated street catalogs, no private files.
'use strict';
const assert=require('node:assert/strict'), {createHash}=require('node:crypto');
const {loadFixture,loadLive}=require('./fixture-catalog.cjs');
const decisions=['rising','falling','drive','orb','briar','thunder','tide','strata','metal','cinder','windstep'];
const nextDecisions=[...decisions,'reed','wake','thorn','pulse','kiln','fault','crag','stormorb'];
const afterRootrun=[...nextDecisions,'rootrun'];
const wire=value=>JSON.parse(JSON.stringify(value));
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ids=rows=>Array.from(rows,r=>r.id);
const markers=new Map();
function catalog(list) {
  const source=loadFixture(rows=>rows.splice(0,rows.length,...rows.filter(row=>list.includes(row.id))));
  assert.deepEqual(ids(source.artLibrary),list);
  assert.deepEqual([...source.skillLibrary.errors],[]);
  markers.set(source,'linjiang-'+list.length+'/1');
  return source;
}
const old=catalog(decisions), prior=catalog(nextDecisions), previous=catalog(afterRootrun);
const beforeJet=catalog([...afterRootrun,'lance','vault','edgecall','geyser','breaker']), A=loadLive();
const admission=markers.get(old), preRootrun=markers.get(prior), preFive=markers.get(previous);
assert.deepEqual([...A.skillLibrary.errors],[]);
assert.equal(old.skillLibrary.abilities.length,12);
assert.equal(old.skillLibrary.combos.length,15);
assert.equal(prior.skillLibrary.abilities.length,16);
assert.equal(prior.skillLibrary.combos.length,19);
const make=(arena,tier,slots)=>arena.create({config:{guided:true,tier,slots,mode:'free'}});
const invalid=fn=>assert.throws(fn,/回放数据无效/);
const verifyLive=tape=>assert.deepEqual(wire(A.validateTape(tape)),tape);
function rebindOpening(g) {
  assert(g.press(0));g.step(50);assert(g.press(1));
  g.configure({slots:['jump','attack','windstepbase']});
  assert(g.press(1));g.step(210);
}
const migrated=(raw,source=old)=>{
  const saved=wire(raw), tape=A.migratePreAdmissionTape(raw);
  assert.deepEqual(raw,saved);
  assert.deepEqual(wire(tape),{...raw,admission:markers.get(source)});
  assert.deepEqual(ids(A.libraryFor(tape.config).combos),ids(source.skillLibrary.combos));
  return wire(tape);
};
function sameFrame(reference,replay) {
  // Compare serialized frames across VM realms. Expand only a difference
  // for diagnostics or when equivalent objects use different key orders.
  const snapshot=g=>JSON.stringify([g.state,g.config,g.offer(),g.activeOutcomes()]);
  const actual=snapshot(replay), expected=snapshot(reference);
  if(actual!==expected)assert.deepEqual(JSON.parse(actual),JSON.parse(expected));
  assert.equal(Object.hasOwn(replay.config,'trialId'),false);
}
function compare(raw,until=raw.duration,source=old) {
  const reference=source.create(), replay=A.create(), tape=raw.skills?migrated(raw,source):raw;
  reference.replay(raw);
  replay.replay(tape);
  assert.deepEqual(ids(replay.library.abilities),ids(source.skillLibrary.abilities));
  assert.deepEqual(ids(replay.library.combos),ids(source.skillLibrary.combos));
  for(let tick=0;tick<=until;tick++){
    if(tick){reference.step();replay.step();}
    sameFrame(reference,replay);
  }
  const expected=wire(reference.tape());
  if(tape.admission)expected.admission=tape.admission;
  assert.deepEqual(wire(replay.tape()),expected);
  assert.equal(replay.localTake().tape.admission,tape.admission);
  return {reference,replay};
}
function perform(g,tail=300) {
  for(let i=0;i<3;i++)if(g.config.slots[i]){g.press(i);g.step(5);}
  g.step(tail);
  return wire(g.tape());
}

// These complete wire digests and accepted/rejected inputs were captured
// with Linjiang.html SHA256 82d6f7ef09458e99158e4ae02a76b708f388d6a339b4c28ee25a98b4b04ed4e8.
// Recreate each take through actual controls on the checked-in 11-decision fixture.
for(const [tier,slots,id,expected] of [
  [2,['attack','tidecall',null],'wake','a7c802a8b7f346c309ed224de351e6f3e83b64474724cc264bc336540645bbbf'],
  [2,['attack','briarbind',null],'thorn','fddc14bb488e5749e70292e51742dd5cfff9d8b2e8a3a38f45ba09ef93616432'],
  [4,['dash','attack','quake'],'crag','b17450a564abd8949454808d3d13af9ecde080b107fb2eb4d6fcce0dc31e1f08']
]){
  // Re-enter the recorded v13 policy before the first attack. A fresh
  // v20 pursuit can now reach the off-axis dummy on the default street.
  const archive=make(old,tier,slots),live=make(A,tier,slots);
  archive.replay(archive.tape());live.replay(live.tape());
  const raw=perform(archive),current=perform(live);
  const key='skill.'+id, damaged=wire(current);
  assert.equal(digest(raw),expected);
  assert(raw.rules.startsWith('[13,') && current.skills[key]);
  delete damaged.skills[key];
  assert.deepEqual(damaged,raw);
  invalid(()=>A.validateTape(damaged));
  invalid(()=>A.migratePreAdmissionTape(current));
  invalid(()=>live.replay(raw));
  assert.deepEqual(wire(live.tape()),current);
  verifyLive(current);
  const {replay}=compare(raw);
  assert.equal(replay.gate(key).ok,false);
  assert.equal(replay.state.events.find(e=>e.type==='rejected')?.clock,id==='crag'?10:5);
  assert(!replay.state.events.some(e=>e.routeId===key));
  assert(live.gate(key).ok && live.state.events.some(e=>e.routeId===key));
  assert.equal(live.library,A.skillLibrary);
  replay.reset();
  assert.equal(replay.library,A.skillLibrary);
  assert(replay.gate(key).ok && replay.tape().skills[key] && !Object.hasOwn(replay.tape(),'admission'));
  replay.replay(migrated(raw));
  replay.replay(current);replay.step(current.duration);
  sameFrame(live,replay);
  assert.deepEqual(wire(replay.tape()),current);
}
// Below the new tier and on unrelated routes, ordinary imports still work.
for(const [tier,slots] of [[3,['dash','attack','quake']],[3,['jump','dash','quake']]]){
  const reference=make(old,tier,slots), raw=perform(reference), replay=A.create();
  verifyLive(raw);replay.replay(raw);replay.step(raw.duration);
  assert.deepEqual(wire(replay.state),wire(reference.state));
  assert.deepEqual(wire(replay.tape()),raw);
}

// A sparse edit, a full replacement, a previously disabled route, and a
// growth-to-free transition all use the same catalog. Exercise both clocks.
function changes(rebind) {
  const g=make(old,5,['jump','windstepbase','attack']);
  assert(g.press(0));g.step(50);assert(g.press(1));
  if(rebind)g.configure({slots:['jump','attack','windstepbase']});
  assert(g.press(g.config.slots.indexOf('attack')));g.step(210);
  g.configure({tier:2,slots:['attack','briarbind','dash'],learnedRoutes:{briar:false}});
  const full=wire(g.config);
  assert(g.press(0));g.step(5);assert(!g.press(1));g.step(70);
  g.configure({learnedRoutes:{briar:true}});
  assert(g.press(2));assert(g.press(1));g.step(175);
  g.configure({tier:3,mode:'growth',slots:['dash','attack','quake']});g.step(2);
  g.configure({tier:4,mode:'free'});
  const raw=perform(g);
  const index=raw.commands.findIndex(c=>c.patch?.tier===2);
  raw.commands[index]={type:'configure',at:raw.commands[index].at,config:full};
  assert(raw.rules.startsWith(rebind?'[14,':'[13,'));
  assert(raw.skills['skill.windstep'] && raw.skills['skill.briar'] && raw.skills.quake);
  return raw;
}
for(const rebind of [false,true]){
  const raw=changes(rebind);
  invalid(()=>A.validateTape(raw));
  for(const until of [51,raw.duration]){
    const {reference,replay}=compare(raw,until);
    if(until<raw.duration){
      reference.stopReplay();replay.stopReplay();
      assert(!replay.tape().skills.quake && !replay.tape().skills.briarbind);
    }
    for(const g of [reference,replay]){
      g.step(215);
      g.configure({mode:'growth',tier:2,slots:['attack','tidecall',null]});
      g.configure({mode:'free',learnedRoutes:{wake:true}});
      g.configure({slots:['attack','reed',null]});
      assert.deepEqual([...g.config.slots],['attack','tidecall',null]);
      assert(!g.gate('skill.wake').ok && !g.gate('reed').ok);
      assert(g.press(0));g.step(5);assert(!g.press(1));g.step(80);
      g.configure({tier:3,slots:['tidecall','dash','jump']});
      assert(g.press(0) && g.press(1) && g.press(2));g.step(200);
    }
    sameFrame(reference,replay);
    const saved=wire(replay.tape()), again=A.create();
    assert.deepEqual(saved,{...wire(reference.tape()),admission});
    assert(saved.skills['skill.tide'] && !saved.skills['skill.wake']);
    again.replay(saved);again.step(saved.duration);
    sameFrame(reference,again);
    assert.deepEqual(wire(again.tape()),saved);
  }
}

// No missing, changed, extra, modern-only or malformed record can be
// laundered through the opt-in function or a re-exported historical file.
const raw=changes(false), tagged=migrated(raw);
const configure=patch=>({at:raw.duration,type:'configure',patch});
for(const change of [
  t=>{delete t.skills.briarbind;},
  t=>{delete t.skills['skill.briar'];},
  t=>{t.skills.quake='changed';},
  t=>{t.skills['skill.windstep']='changed';},
  t=>{t.skills.unknown='extra';},
  t=>{t.skills.orb=A.practice.skillSignature('orb');},
  t=>{t.skills['skill.crag']=A.practice.skillSignature('skill.crag');},
  t=>{t.config.slots[0]='reed';},
  t=>{t.config.learnedRoutes={thorn:false};},
  t=>{t.commands.find(c=>c.config).config.learnedRoutes.wake=true;},
  t=>{t.commands.push(configure({slots:['attack','fault',null]}));},
  t=>{t.commands.push(configure({learnedRoutes:{crag:false}}));},
  t=>{t.commands.push({at:t.duration,type:'practice',id:'orb',signature:'stale'});},
  t=>{t.rules=t.rules.replace(/^\[13,/, '[12,');},
  t=>{t.schema='arena-trial/1';}
]){
  const bad=wire(raw);change(bad);
  invalid(()=>A.migratePreAdmissionTape(bad));
  invalid(()=>A.validateTape({...bad,admission}));
}
invalid(()=>A.migratePreAdmissionTape(tagged));
for(const value of [null,false,'linjiang-11/2',{}])invalid(()=>A.validateTape({...tagged,admission:value}));
const cut=A.sequence.studyFor('briar'), contact=cut.contact;
try {
  cut.contact++;
  const edited={...tagged,skills:{...tagged.skills,'skill.briar':A.practice.skillSignature('skill.briar')}};
  invalid(()=>A.validateTape(edited));
  invalid(()=>A.validateTape(tagged));
} finally {cut.contact=contact;}
verifyLive(tagged);

// Linjiang.html SHA256 0bdd86271d4c5c3dbfd505ce4fd612760fa1dbbb2b4b6da2a8b1a7f750615751.
// The K3 pair used to reject reed at +5. In v14 the pair first appears
// after an airborne rebind, so looking only at the initial slots fails.
const pair=['dash','reed',null];
function dashReed(arena,version) {
  const g=version===13 ? make(arena,3,pair) : make(arena,5,['jump','windstepbase','attack']);
  if(version===14){
    rebindOpening(g);
    g.configure({tier:3,slots:pair});
  }
  assert(g.press(0));g.step(5);assert.equal(g.press(1),arena===A);g.step(180);
  return g;
}
for(const [version,expected] of [
  [13,'9197d60caa60750450004694f36cb9987dd4c22996a71889b593b7ca77b1eafc'],
  [14,'8c189d4dfd3639979dff07b417cdaedd10fa9e3e5eafb02869c813b6c7860092']
]){
  const original=dashReed(prior,version), live=dashReed(A,version);
  const raw=wire(original.tape()), current=wire(live.tape()), damaged=wire(current);
  assert.equal(digest(raw),expected);
  assert(raw.rules.startsWith('['+version+',') && current.skills['skill.rootrun']);
  delete damaged.skills['skill.rootrun'];
  assert.deepEqual(damaged,raw);
  verifyLive(current);
  invalid(()=>A.validateTape(damaged));
  invalid(()=>A.migratePreAdmissionTape(current));
  invalid(()=>A.validateTape({...raw,admission}));
  const {replay}=compare(raw,raw.duration,prior);
  assert(!replay.gate('skill.rootrun').ok && live.gate('skill.rootrun').ok);
  assert.equal(replay.state.events.find(e=>e.type==='rejected')?.clock,version===13?5:265);
  assert(live.state.events.some(e=>e.routeId==='skill.rootrun'));
  replay.reset();assert.equal(replay.library,A.skillLibrary);
  assert(replay.gate('skill.rootrun').ok && !Object.hasOwn(replay.tape(),'admission'));
  if(version===14){
    const full=wire(raw), index=full.commands.findIndex(row=>row.patch?.tier===3);
    full.commands[index]={at:full.commands[index].at,type:'configure',config:wire(original.config)};
    compare(full,full.duration,prior);
  }

  // Stop before the second press, or even before equipping reed. The
  // exported prefix must retain its catalog without signing future skills.
  const {reference,replay:partial}=compare(raw,version===13?2:51,prior);
  reference.stopReplay();partial.stopReplay();
  const prefix=wire(partial.tape()), resumed=A.create();
  assert.equal(!!prefix.skills.reed,version===13);
  resumed.replay(prefix);resumed.step(prefix.duration);
  sameFrame(reference,resumed);
  for(const g of [reference,partial,resumed]){
    g.step(230);
    g.configure({mode:'growth',tier:5,slots:['reed','dash','briarbind']});
    g.configure({mode:'free',learnedRoutes:{rootrun:true}});
    assert(g.gate('skill.briar').ok && !g.gate('skill.rootrun').ok);
    assert(g.press(1));g.step(5);assert(!g.press(0));g.step(100);
    g.configure({slots:['attack','tidecall',null]});
    assert(g.gate('skill.wake').ok && g.press(0) && g.press(1));g.step(180);
  }
  sameFrame(reference,partial);sameFrame(reference,resumed);
  const saved=wire(resumed.tape()), again=A.create();
  assert.deepEqual(saved,{...wire(reference.tape()),admission:preRootrun});
  assert(saved.skills['skill.wake'] && saved.skills['skill.briar'] && !saved.skills['skill.rootrun']);
  again.replay(saved);again.step(saved.duration);sameFrame(reference,again);
  assert.deepEqual(wire(again.tape()),saved);
  for(const change of [
    t=>{delete t.skills.reed;},
    t=>{t.skills.reed='stale';},
    t=>{delete t.skills['skill.wake'];},
    t=>{t.skills['skill.briar']='stale';},
    t=>{t.skills['skill.rootrun']=current.skills['skill.rootrun'];},
    t=>{t.skills.unknown='extra';},
    t=>{t.config.learnedRoutes={rootrun:false};},
    t=>{t.commands.push({type:'configure',at:t.duration,patch:{learnedRoutes:{rootrun:true}}});}
  ]){
    const bad=wire(saved);change(bad);
    invalid(()=>A.validateTape(bad));
    delete bad.admission;
    invalid(()=>A.migratePreAdmissionTape(bad));
  }
}
// Reed alone is insufficient. Each of these has an exact ordinary reading.
for(const edit of [{tier:2},{mode:'growth'},{guided:false},{slots:['attack','reed',null]}]){
  const g=prior.create({config:{guided:true,mode:'free',tier:3,slots:pair,...edit}});
  const raw=perform(g), replay=A.create();
  verifyLive(raw);invalid(()=>A.migratePreAdmissionTape(raw));
  replay.replay(raw);replay.step(raw.duration);
  assert.deepEqual(wire(replay.state),wire(g.state));
}
// Linjiang.html SHA256 3203245af017e01892ae27088538784c84457d8069e6b1c7f53816f1c2a2be42.
// Body-only takes were v10/v11. A preceding slot, switch or active rebind
// can put the exact same physical inputs into a learned v13/v14 take.
const body=['dash','attack','jump'], water=['dash','tidecall',null], tide=['tidecall','dash','jump'];
function beforeFive(arena,slots,opening) {
  const initial=opening==='rebind'?['jump','windstepbase','attack']:opening==='orb'?['orb',null,null]:slots;
  const g=make(arena,3,initial);
  if(opening==='rebind'){
    rebindOpening(g);
    g.configure({slots});
  }else if(opening==='orb'){g.step(2);g.configure({slots});}
  else if(opening==='preset')assert(g.practice('briar') && g.practice(null));
  else if(opening==='switch')g.configure({learnedRoutes:{briar:false}});
  for(const id of slots.includes('tidecall')?['dash','tidecall']:body){
    g.press(slots.indexOf(id));g.step(5);
  }
  g.step(200);
  return g;
}
for(const [slots,opening,version,expected] of [
  [body,'',10,'5bd3d0d6f1102789c080bcb77b6f081a48582755f0511ad53de17acd5d8f4b9f'],
  [body,'preset',11,'05b1e29ccd43598fc43c0a2048756f7a570d0f8821930a0d66199f1e4af51e91'],
  [body,'switch',13,'3e0a86c827ba1a81c78d599a8b37bb196356dfb05f331d4e0c9f94a3dabaeda4'],
  [body,'orb',13,'40a4291300367a33f141189a7427f107a7d246846fa2af0000e49576122abacb'],
  [body,'rebind',14,'ced5896f105543d348c337093e5fadf19f8c00027e16b2ab649e091bc18f722d'],
  [water,'',13,'61b4078d612c4009b8370207a6b1be04c8999a8055ebb83d856d72935d272429'],
  [water,'rebind',14,'060b487ad9d2fef1c998b61f3a72b0dc76dd8ef156fb525b31c93d1f3673a22c'],
  [tide,'',13,'a8e53b0390b47b4cc2d2911f35d5a52931ca7802cf2100daf6f8d1d081525d6d'],
  [['dash','attack','tidecall'],'',13,'be426ac25ca6bfdd21f874ed72670ba6428d843444b2d68c401502b04b3b700e'],
  [['dash','reed','tidecall'],'',13,'3f181992c99fce3b914292a5dcb0576f7089fef85c0c8ac40f12ef65170cba10']
]){
  const raw=wire(beforeFive(previous,slots,opening).tape()), live=beforeFive(A,slots,opening);
  const key=slots===body?'skill.vault':'skill.breaker', current=wire(live.tape());
  assert.equal(digest(raw),expected);
  assert(raw.rules.startsWith('['+version+',') && current.skills[key]);
  assert(live.state.events.some(e=>e.routeId===key));
  verifyLive(current);
  invalid(()=>A.migratePreAdmissionTape(current));
  if(version<13){
    verifyLive(raw);
    invalid(()=>A.migratePreAdmissionTape(raw));
  }else{
    const damaged=wire(current);delete damaged.skills[key];
    assert.deepEqual(damaged,raw);
    invalid(()=>A.validateTape(damaged));
  }
  const {reference,replay}=compare(raw,raw.duration,previous);
  assert(!replay.gate(key).ok && !replay.state.events.some(e=>e.routeId===key));
  if(version<13){
    for(const g of [reference,replay]){
      g.configure({focus:false});for(const i of [0,1,2]){g.press(i);g.step(5);}g.step(200);
    }
    sameFrame(reference,replay);
    assert.deepEqual(wire(replay.tape()),wire(reference.tape()));
    const check=A.create();check.replay(replay.tape());check.step(replay.state.clock);
    sameFrame(reference,check);
  }
  for(const g of [reference,replay]){
    g.configure({slots:['dash','reed','tidecall']});
    assert(g.gate('skill.rootrun').ok && !g.gate('skill.breaker').ok);
    assert(g.press(0) && g.press(1));g.step(180);
  }
  sameFrame(reference,replay);
  const saved=wire(replay.tape()), again=A.create();
  assert.deepEqual(saved,{...wire(reference.tape()),admission:preFive});
  again.replay(saved);again.step(saved.duration);sameFrame(reference,again);
  assert.deepEqual(wire(again.tape()),saved);
  const bad=wire(saved);delete bad.skills['skill.rootrun'];
  invalid(()=>A.validateTape(bad));
  replay.reset();assert(replay.gate('skill.breaker').ok && !replay.tape().admission);
}
// An old take may end before the first conflicting loadout. Retain the
// selected catalog in the saved prefix, even without the later signatures.
{
  const raw=wire(beforeFive(previous,water,'rebind').tape());
  const {reference,replay}=compare(raw,51,previous);
  reference.stopReplay();replay.stopReplay();
  const partial=wire(replay.tape());
  assert.equal(partial.admission,preFive);assert(!partial.skills.tidecall);
  replay.replay(partial);replay.step(partial.duration);
  sameFrame(reference,replay);
  for(const change of [
    t=>{delete t.skills.tidecall;},
    t=>{t.skills['skill.windstep']='stale';},
    t=>{t.skills['skill.vault']=A.practice.skillSignature('skill.vault');},
    t=>{t.commands.push({at:t.duration,type:'configure',patch:{learnedRoutes:{breaker:false}}});},
    t=>{t.config.learnedRoutes={vault:true};},
    t=>{t.commands.push({at:t.duration,type:'configure',patch:{slots:['lance','geyser','edgecall']}});}
  ]){
    const bad=wire(raw);change(bad);
    invalid(()=>A.migratePreAdmissionTape(bad));
    invalid(()=>A.validateTape({...bad,admission:preFive}));
  }
}
// A disabled physical branch must still be signed if the kit later
// changes. Its missing signature would make the game reject its own take.
{
  const g=A.create({config:{guided:true,tier:3,slots:body,weights:{rush:0,slide:0}}});
  assert(!g.gate('skill.vault').ok && g.tape().skills['skill.vault']);
  g.step(20);g.configure({slots:['orb',null,null]});assert(g.press(0));g.step(12);
  const replay=A.create();replay.replay(g.tape());replay.step(g.state.clock);
  sameFrame(g,replay);
}
// An unrelated skill revision cannot block a native tape. Verify the
// historical catalog before accepting a first learned edit on that take.
{
  const native=wire(beforeFive(previous,body,'').tape()), signed=wire(beforeFive(previous,water,'').tape());
  const replay=A.create(), root=A.sequence.studyFor('rootrun'), contact=root.contact;
  try {
    root.contact++;
    replay.replay(native);replay.step(native.duration);
    invalid(()=>A.migratePreAdmissionTape(signed));
    invalid(()=>replay.configure({slots:water}));
    assert.deepEqual(wire(replay.tape()),native);
    assert.deepEqual([...replay.config.slots],body);
  } finally {root.contact=contact;}
  replay.configure({slots:water});
  assert.equal(replay.tape().admission,preFive);
}
// Linjiang.html SHA256 96124cfd9850cad8cf465186be1200f21f441ae75c8efd21b44880c2f169e9f6.
// At +5 the old jump rejects kiln. The +10 dash starts its own slide at
// +14. The same keys now commit the jet, or open a slow cue if dash waits.
const jet=['jump','kiln','dash'], jetKey='skill.updraft';
function jetTake(arena,version) {
  const g=make(arena,3,version===13?jet:['jump','windstepbase','attack']);
  if(version===14){rebindOpening(g);g.configure({slots:jet});}
  return {g,tape:perform(g,315)};
}
for(const [version,expected] of [
  [13,'3c1eb52fd9a341ae0d58bbd85852fa0b1d62818239fbc1fd86606b203efaf38f'],
  [14,'c29c287be9d811b683017bd2432ae3181a71c5037f9e4ba0c73cdbd1b22d89e7']
]){
  const {g:source,tape:raw}=jetTake(beforeJet,version), {g:live,tape:now}=jetTake(A,version);
  const start=version===13?0:260, damaged=wire(now);
  assert.equal(digest(raw),expected);
  assert.equal(raw.skills.kiln,'275-d3ee29');
  assert(raw.rules.startsWith('['+version+',') && now.skills[jetKey]);
  delete damaged.skills[jetKey];assert.deepEqual(damaged,raw);
  invalid(()=>A.validateTape(damaged));invalid(()=>A.migratePreAdmissionTape(now));
  verifyLive(now);
  const {reference,replay}=compare(raw,raw.duration,beforeJet);
  assert(replay.state.events.some(e=>e.type==='rejected' && e.clock===start+5));
  assert(replay.state.events.some(e=>e.type==='attack_start' && e.outcomeId==='slide' && e.clock===start+14));
  assert(live.state.events.some(e=>e.type==='route' && e.routeId===jetKey && e.clock===start+10));
  assert(!replay.gate(jetKey).ok && replay.library.combo('vault') && replay.library.combo('breaker'));
  if(version===14){
    const full=wire(raw), index=full.commands.findIndex(c=>c.at===start && c.type==='configure');
    full.commands[index]={at:start,type:'configure',config:wire(source.config)};
    compare(full,full.duration,beforeJet);
  }
  const early=compare(raw,version===13?3:51,beforeJet).replay;
  early.stopReplay();
  const prefix=wire(early.tape());
  assert.equal(!!prefix.skills.kiln,version===13);
  assert.equal(prefix.admission,'linjiang-25/1');
  const resumed=A.create();resumed.replay(prefix);resumed.step(prefix.duration);
  sameFrame(early,resumed);
  for(const g of [reference,replay,early,resumed]){
    g.step(270);g.configure({slots:jet,learnedRoutes:{updraft:true}});
    const tick=g.state.tick;
    assert(g.press(0));g.step(5);assert(!g.press(1));g.step(45);
    assert.equal(g.state.tick,tick+50);assert.equal(g.offer(),null);
  }
  sameFrame(reference,replay);sameFrame(early,resumed);
  const saved=wire(resumed.tape()), again=A.create();
  assert(!saved.skills[jetKey] && saved.skills.kiln);
  again.replay(saved);again.step(saved.duration);sameFrame(resumed,again);
  assert.deepEqual(wire(again.tape()),saved);
  replay.reset();assert(replay.gate(jetKey).ok && !replay.tape().admission);
  assert(replay.press(0));replay.step(5);assert(replay.press(1));replay.step(27);
  assert.deepEqual(wire(replay.offer()),{keys:[2],left:72,total:72,rate:1/6});
  replay.step(18);assert.equal(replay.state.tick,35);
  assert(replay.press(2));replay.step(300);
  again.replay(replay.tape());again.step(replay.state.clock);sameFrame(replay,again);
  for(const change of [
    t=>{delete t.skills.kiln;}, t=>{t.skills.kiln='changed';},
    t=>{t.skills[jetKey]=now.skills[jetKey];}, t=>{t.skills.unknown='extra';},
    t=>{t.config.learnedRoutes={updraft:false};},
    t=>{t.commands.push({at:t.duration,type:'configure',patch:{learnedRoutes:{updraft:true}}});}
  ]){
    const bad=wire(raw);change(bad);
    invalid(()=>A.migratePreAdmissionTape(bad));
    invalid(()=>A.validateTape({...bad,admission:'linjiang-25/1'}));
  }
}
// The first missing route in command order may belong to a later release.
for(const [source,slots] of [[prior,pair],[previous,water]]){
  const g=make(source,3,jet);g.step(2);g.configure({slots});g.step(2);
  compare(wire(g.tape()),g.state.clock,source);
}
for(const edit of [{tier:2},{mode:'growth'},{guided:false},{slots:['jump','kiln',null]}]){
  const g=beforeJet.create({config:{guided:true,tier:3,slots:jet,...edit}}), raw=perform(g);
  verifyLive(raw);invalid(()=>A.migratePreAdmissionTape(raw));
  const replay=A.create();replay.replay(raw);replay.step(raw.duration);
  assert.deepEqual(wire(replay.state),wire(g.state));
}
// Exact archived Tide take digests from the original v9 and v12 engines.
// A newer learned branch sharing those three slots cannot enter the take.
for(const [version,tidecall,combo,expected,x] of [
  [9,'319-3a7c7efa','1696-4aec263','6f0d07373572e0ba87f6aea319c33a80734b9ffd08587eeb2f62af104038440e',514.0380102040815],
  [12,'5372-c20d67b3','8215-386b40ac','e6bd9630ee452e7a126b8bace55800c9bbb6e0176aaf9702b9d864561c533873',513.7680102040815]
]){
  const base=make(previous,5,tide), replay=A.create();
  for(const i of [0,1,2])assert(base.press(i));
  base.step(230);
  const raw=wire(base.tape());
  raw.rules=raw.rules.replace(/^\[13,/,'['+version+',');
  raw.skills={tidecall,'skill.tide':combo};
  assert.equal(digest(raw),expected);
  replay.replay(raw);replay.step(raw.duration);
  assert.deepEqual([replay.state.tick,replay.state.hits,replay.state.player.x],[228,1,x]);
  assert.deepEqual(wire(replay.tape()),raw);
  assert(replay.gate('skill.tide').ok && !replay.gate('skill.breaker').ok);
  assert.equal(replay.library.abilities.length,7);assert.equal(replay.library.combos.length,6);
  invalid(()=>A.validateTape({...raw,skills:{tidecall}}));
  invalid(()=>A.validateTape({...raw,skills:{...raw.skills,'skill.breaker':A.practice.skillSignature('skill.breaker',version<10,true)}}));
  replay.configure({slots:body});assert(!replay.gate('skill.vault').ok);
  replay.reset();assert(replay.gate('skill.vault').ok);
}
console.log('Arena admission replay passed · v9/v12 Tide, v10/v11 continuation, explicit 11/19/20/25-decision v13/v14 migration,',
  'per-tick street parity, reconfiguration, continuation, re-export and rejection checks.');
