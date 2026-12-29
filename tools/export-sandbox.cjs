// Produce one offline handout from the same scripts as the street.
// The desktop bootstrap (tokens, extension files and live Field data) stays out.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {bundle} = require('../Arena/runtime.cjs');
const root = path.dirname(__dirname);

function offlineSandbox() {
  const {html, revision} = bundle(root,{verifyLibrary:true});
  assert(!/<script\b[^>]*\bsrc=|<link\b[^>]*\brel=["']stylesheet|id="arena-bootstrap"/i.test(html),
    'Sandbox depends on external scripts, styles or the local host');
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => new vm.Script(m[1]));
  const context = vm.createContext({structuredClone});
  context.window = context;
  // The last script owns the DOM. Exercise the rest with no desktop globals
  // and no storage, as on a recipient's first launch.
  for (const script of scripts.slice(0, -1)) script.runInContext(context, {timeout:3000});
  const A = context.Arena;
  const library = A.skillLibrary;
  assert(A.artLibrary?.length,'Missing approvals in Arena/content/library/approved.js');
  assert(library,'Missing Arena/content/skill-library.js');
  assert(!library.errors?.length, Array.from(library.errors || []).join(' / '));
  assert(!A.libraryError, A.libraryError);
  assert(A.trials && typeof A.createTrial==='function','Missing manual trial entry in Arena/core/trials.js');
  const game = A.create({mapId:'city-07', config:{mode:'free', guided:true}});
  assert.equal(game.state.mapId, 'city-07');
  assert(game.state.targets.length, 'Missing offline training targets');
  assert(library.abilities.length && library.combos.length, 'Missing street skill catalog');
  let singles=0, combos=0;
  for (const row of A.artLibrary) {
    assert.equal(row.status, 'approved');
    const recipes=row.kind==='combo' ? [row,...(row.combos || [])] : [];
    const setup=row.abilities.find(def=>def.state);
    singles+=row.abilities.length;
    combos+=recipes.length;
    for(const def of [...row.abilities,...recipes]){
      const item=def.path ? library.combo(def.id) : library.ability(def.id);
      assert(item && !item.trial && item.delivery!=='trial', 'Missing ordinary skill: '+def.id);
      assert.equal(item.ownerId,row.id,def.id+' owner');
      assert.equal(item.delivery,row.delivery,def.id+' delivery');
      assert.equal(item.acceptedRevision,def.acceptedRevision??row.acceptedRevision,def.id+' revision');
      assert.equal(item.tier,parseInt(def.tier,10),def.id+' tier');
      if(def.path){
        assert.deepEqual(item.path,def.path,def.id+' recipe');
        if(setup)assert.equal(item.setupId,setup.id,def.id+' retained setup');
      }else{
        assert.equal(item.state,def.state,def.id+' setup state');
        assert.equal(!!item.airStep,!!def.airStep,def.id+' air input');
      }
      if(row.delivery==='authored')assert(A.trialDelivery?.has?.(item.studyId) &&
        Number.isInteger(A.trialDelivery.releaseFrame?.(item.studyId)),
        'Missing street handler in Arena/core/trial-delivery.js: '+def.id);
    }
    for (const id of [row.id, ...(row.linked || [])]) {
      assert(A.sequence.cut(id)?.frames.length && A.direction.layers(id).length, 'Missing performance '+id);
    }
  }
  assert.equal(library.abilities.length,singles,'Unexpected single in ordinary equipment');
  assert.equal(library.combos.length,combos,'Unexpected recipe in ordinary equipment');
  // Deliberately move the keys away from their rehearsal positions. A
  // hardcoded presentation sequence cannot pass as a live recipe.
  function exercise(item,held=false) {
    const path = item.path || [item.id];
    const slots = [...new Set(path)].reverse();
    while (slots.length<3) slots.unshift(null);
    const trial = A.create({config:{mode:'free',guided:true,tier:item.tier}});
    trial.configure({slots});
    assert.equal(trial.library,library,item.id+' used a temporary library');
    assert(!trial.config.trialId && !trial.state.trialId,item.id+' opened a manual trial');
    assert.deepEqual(Array.from(trial.config.slots),slots,'Slot mapping '+item.id);
    const id = item.studyId || item.id;
    const study = A.sequence.studyFor(id);
    assert(study,'Missing timeline '+id);
    // A prior setup can outlive its cast. The next branch has fewer real
    // inputs and must never slow down on the strength of that stored state.
    if(held){
      const setup=library.ability(item.setupId);
      assert(setup?.state && setup.id===path[0],item.id+' missing setup');
      assert(trial.press(slots.indexOf(setup.id)));
      const limit=A.sequence.studyFor(setup.studyId).end+A.Hz;
      for(let n=0;n<limit && trial.state.practiceCast;n++)trial.step();
      assert(!trial.state.practiceCast && trial.state[setup.state],item.id+' lost held setup');
    }
    const order=held ? path.slice(1) : path;
    for(const [index,ability] of order.entries()){
      const key=slots.indexOf(ability);
      if(index){
        for(let n=0;n<study.end+trial.config.window && !trial.offer()?.keys.includes(key);n++)trial.step();
        const offer = trial.offer();
        assert(offer?.keys.includes(key),item.id+' missing follow-up '+(key+1));
        // A prompt may help the player without slowing play. Only the
        // pending third action can stretch time, even on remapped buttons.
        if(index===2 && order.length===3)assert(offer.rate>0 && offer.rate<1,item.id+' missing third-key focus');
        else assert.equal(offer.rate,1,item.id+' slowed an early or short handoff');
      }
      const accepted=trial.press(key);
      assert(accepted,item.id+' rejected key '+(key+1)+' · '+trial.state.events.at(-1)?.text);
    }
    let played=false;
    for(let n=0;n<study.end+A.Hz;n++){
      trial.step();
      const q=trial.state.sequence;
      if(q?.live && q.id===id){
        if(item.delivery==='authored' || item.acceptedRevision>0)
          assert(q.trial,item.id+' lost the approved performance');
        played=true;
      }
      if(played && !trial.state.practiceCast)break;
    }
    assert(!trial.state.practiceId && played && !trial.state.practiceCast,
      item.id+' failed to cast or recover in normal slots');
    const {events,player,stop}=trial.state;
    if(item.path)assert.deepEqual(Array.from(events.filter(e=>e.type==='route'),e=>e.routeId),
      ['skill.'+item.id],item.id+' selected a different branch');
    const y=player.y;
    trial.move(0,1);
    trial.step(stop+1);
    assert(player.y>y,item.id+' did not return movement after hit stop');
    const tape=JSON.parse(JSON.stringify(trial.tape())), replay=A.create();
    assert.equal(tape.schema,'arena-tape/1');
    const pursuit=A.approachFor(order[0]) && !held;
    assert.match(tape.rules,pursuit?/^\[(?:13|20),/:/^\[13,/,item.id+' missing learned recording');
    replay.replay(tape);
    replay.step(tape.duration);
    assert.deepEqual(replay.state,trial.state,item.id+' playback diverged');
  }
  for(const item of [...library.abilities,...library.combos])exercise(item);
  const held=library.combos.filter(row=>row.setupId);
  for(const item of held)exercise(item,true);
  console.log('Ordinary street:',A.artLibrary.length,'decisions,',combos,'combos,',singles,'singles and',
    held.length,'held-state branches played and replayed');
  // Exercise the same isolated trial entry in the portable file without
  // registering a pending skill in the main player's library or profile.
  const liveBefore=JSON.stringify([game.config,game.state,game.tape()]);
  const approvedBefore=JSON.stringify([library.abilities,library.combos,A.artLibrary]);
  const pending=A.trials.list();
  for(const row of A.artLibrary){
    const listed=pending.find(parent=>parent.id===row.id);
    assert.equal(!!listed,row.pendingRevision,'Review status out of sync: '+row.id);
    if(listed)assert(listed.revision,'Approved family appeared as a new draft: '+row.id);
  }
  let available=0, blocked=0;
  for (const parent of pending) {
    if(parent.revision)assert(A.artLibrary.some(row=>row.id===parent.id && row.pendingRevision),
      'Unregistered revision: '+parent.id);
    else assert(A.arts[parent.id]?.ready>0 && !library.combo(parent.id) && !library.ability(parent.id),
      'Unregistered or already approved draft: '+parent.id);
    assert(parent.branches.length && parent.branches[0].id===parent.id,
      'Main action must be first: '+parent.id);
    for (const branch of parent.branches) {
      const plan=A.trials.prepare(parent.id,branch.id);
      if (!plan.ok) {
        assert(plan.errors?.length && plan.errors.every(reason=>typeof reason==='string' && reason.trim()),
          'Missing availability reason: '+branch.id);
        console.warn('Unavailable draft',parent.id,branch.id,plan.errors.join(' / '));
        blocked++;
        continue;
      }
      const session=A.createTrial(game,plan);
      try {
        const test=session.game;
        assert.notEqual(test,game,'Trial reused the live session');
        assert.notEqual(test.library,library,'Trial reused ordinary equipment');
        assert.equal(test.state.trialId,parent.id);
        assert.deepEqual(Array.from(test.config.slots),Array.from(plan.slots));
        assert(!test.state.practiceId,'Trial routed to the legacy physical drill');
        const order=Array.from(plan.path);
        assert(order.length>0 && order.length<=3,'Invalid trial path: '+branch.id);
        for(const [i,ability] of order.entries()){
          const key=test.config.slots.indexOf(ability);
          assert(key>=0,branch.id+' missing '+ability);
          if(i){
            for(let n=0;n<720&&!test.offer()?.keys.includes(key);n++)test.step();
            const offer=test.offer();
            assert(offer?.keys.includes(key),'Missing trial cue: '+branch.id+' / '+ability);
            if(i===1)assert.equal(offer.rate,1,branch.id+' early slowdown');
          }
          const accepted=test.press(key);
          assert(accepted,'Trial input rejected: '+branch.id+' / '+ability+' · '+test.state.events.at(-1)?.text);
        }
        let played=false;
        for(let n=0;n<900;n++){
          test.step();
          const q=test.state.sequence;
          if(q?.id===branch.id && q.live && q.trial)played=true;
          if(played&&!test.state.practiceCast)break;
        }
        assert(played&&!test.state.practiceCast,branch.id+' failed to play or release');
        assert.throws(()=>A.validateTape(JSON.parse(JSON.stringify(test.tape()))),branch.id+' leaked a trial recording');
        available++;
      } finally {
        session.dispose();
      }
    }
  }
  assert.equal(JSON.stringify([game.config,game.state,game.tape()]),liveBefore,'Trial changed live state');
  assert.equal(JSON.stringify([library.abilities,library.combos,A.artLibrary]),approvedBefore,'Trial changed approvals');
  console.log('Manual street trials:',available,'playable,',blocked,'with reported dependencies');
  return {html, revision, titles:A.artLibrary.map(row => row.title)};
}

if (require.main === module) {
  const args = process.argv.slice(2);
  assert(!args.length || (args.length === 1 && args[0] === '--check'),
    'Use node tools/export-sandbox.cjs [--check]');
  const {html, revision, titles} = offlineSandbox();
  console.log('Offline sandbox', revision, titles.join(' · '));
  if (!args.length) {
    const output = path.join(root, 'WorkspaceData', 'Share', 'Linjiang.html');
    fs.mkdirSync(path.dirname(output), {recursive:true});
    fs.writeFileSync(output, html, 'utf8');
    assert.equal(fs.readFileSync(output, 'utf8'), html);
    console.log(output);
  }
}
