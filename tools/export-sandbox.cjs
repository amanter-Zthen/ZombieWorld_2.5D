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
  const {html, revision} = bundle(root);
  assert(!/<script\b[^>]*\bsrc=|<link\b[^>]*\brel=["']stylesheet|id="arena-bootstrap"/i.test(html),
    'Sandbox depends on external scripts, styles or the local host');
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => new vm.Script(m[1]));
  const context = vm.createContext({structuredClone});
  context.window = context;
  // The last script owns the DOM. Exercise the rest with no desktop globals
  // and no storage, as on a recipient's first launch.
  for (const script of scripts.slice(0, -1)) script.runInContext(context, {timeout:3000});
  const A = context.Arena;
  assert(!A.libraryError, A.libraryError);
  const game = A.create({mapId:'city-07', config:{mode:'free', guided:true}});
  assert.equal(game.state.mapId, 'city-07');
  assert(game.state.targets.length, 'Missing offline training targets');
  assert(A.artLibrary.length, 'No approved performances');
  const library = A.skillLibrary;
  assert(library?.abilities.length && library.combos.length, 'Missing street skill catalog');
  assert(!library.errors?.length, Array.from(library.errors || []).join(' / '));
  for (const row of A.artLibrary) {
    assert.equal(row.status, 'approved');
    assert(row.kind==='single' ? library.ability(row.id) : library.combo(row.id),
      'Review-only entry missing from normal equipment: '+row.id);
    for (const id of [row.id, ...(row.linked || [])]) {
      assert(A.sequence.cut(id)?.frames.length && A.direction.layers(id).length, 'Missing performance '+id);
    }
  }
  // Deliberately move the keys away from their rehearsal positions. A
  // hardcoded presentation sequence cannot pass as a live recipe.
  for (const item of [...library.abilities,...library.combos]) {
    const order = item.path || [item.id];
    const slots = [...new Set(order)].reverse();
    while (slots.length<3) slots.unshift(null);
    const trial = A.create({config:{mode:'free',guided:true,tier:item.tier}});
    trial.configure({slots});
    assert.deepEqual(Array.from(trial.config.slots),slots,'Slot mapping '+item.id);
    const id = item.studyId || item.id;
    const study = A.sequence.studyFor(id);
    assert(study,'Missing timeline '+id);
    for(const [index,ability] of order.entries()){
      const key=slots.indexOf(ability);
      if(index){
        for(let n=0;n<study.end+trial.config.window && !trial.offer();n++)trial.step();
        const offer = trial.offer();
        assert(offer?.keys.includes(key),item.id+' missing follow-up '+(key+1));
        // A prompt may help the player without slowing play. Only the
        // pending third action can stretch time, even on remapped buttons.
        if(index !== 2 || order.length !== 3)
          assert.equal(offer.rate,1,item.id+' slowed an early or short handoff');
      }
      assert(trial.press(key),item.id+' rejected key '+(key+1));
    }
    let played=false;
    for(let n=0;n<study.end+A.Hz;n++){
      trial.step();
      if(trial.state.sequence?.id===id)played=true;
      if(played && !trial.state.practiceCast)break;
    }
    assert(!trial.state.practiceId && played && !trial.state.practiceCast,
      item.id+' failed to cast or recover in normal slots');
  }
  // Exercise the same isolated trial entry in the portable file without
  // registering a pending skill in the main player's library or profile.
  assert(A.trials && typeof A.createTrial==='function','Missing manual trial entry');
  const liveBefore=JSON.stringify([game.config,game.state,game.tape()]);
  const approvedBefore=JSON.stringify([library.abilities,library.combos,A.artLibrary]);
  let available=0, blocked=0;
  for (const parent of A.trials.list()) {
    assert(parent.branches.length && parent.branches[0].id===parent.id,
      'Main action must be first: '+parent.id);
    for (const branch of parent.branches) {
      const plan=A.trials.prepare(parent.id,branch.id);
      if (!plan.ok) {
        assert(plan.errors?.length && String(plan.errors[0]).trim(),'Missing availability reason: '+branch.id);
        blocked++;
        continue;
      }
      const session=A.createTrial(game,plan);
      try {
        const test=session.game;
        assert.notEqual(test,game,'Trial reused the live session');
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
          assert(test.press(key),'Trial input rejected: '+branch.id+' / '+ability);
        }
        let played=false;
        for(let n=0;n<900;n++){
          test.step();
          const q=test.state.sequence;
          if(q?.id===branch.id && q.live && q.trial)played=true;
          if(played&&!test.state.practiceCast)break;
        }
        assert(played&&!test.state.practiceCast,branch.id+' failed to play or release');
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
