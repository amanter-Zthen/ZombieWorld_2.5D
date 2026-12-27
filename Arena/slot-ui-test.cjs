// Exercise the same player controls as index.html, with a deterministic clock.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const {ok, equal, deepEqual, match, doesNotMatch} = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of html.matchAll(/<script src="([^"]+)"/g)) {
  if (src.startsWith('ui/')) break;
  require(path.join(__dirname,src));
}
const A = globalThis.Arena, library = A.skillLibrary, browser = require('./input-test.cjs');
deepEqual(library.errors,[]);
doesNotMatch(html,/practiceMenu|practiceExit|大招试练/);
match(html,/三键连招接上前两招后，仅在等待第三次按键时放慢/);
for (const id of ['orb','quake','windpunch','briarbind','thunderseed','thunderfall','tidecall'])
  ok(library.ability(id),id);
for (const id of ['rising','falling','drive','briar','thunder','tide']) ok(library.combo(id),id);
for (const study of Object.values(A.arts)) {
  if (study.parent || A.artLibrary.some(row=>row.id===study.id)) continue;
  equal(library.combo(study.id),undefined);
  equal(library.ability(study.id),undefined);
}

const permutations = values => values.length ? values.flatMap((v,i) =>
  permutations(values.filter((_,j)=>i!==j)).map(rest=>[v,...rest])) : [[]];
function button(b,root,attribute,value) {
  const host=b.get(root);
  const marker='data-'+attribute+(value===undefined ? '' : '="'+value+'"');
  const tag=Array.from(host.innerHTML.matchAll(/<button\b([^>]*)>/g),m=>m[1])
    .find(attrs=>attrs.includes(marker));
  ok(tag,root+' missing '+marker);
  doesNotMatch(tag,/\bdisabled\b/);
  const dataset={};
  for (const [,k,v] of tag.matchAll(/data-([\w-]+)(?:="([^"]*)")?/g))
    dataset[k.replace(/-([a-z])/g,(_,ch)=>ch.toUpperCase())]=v || '';
  host.firstElementChild.onclick({target:{closest:selector=>selector==='button'?{dataset}:null}});
}
function choose(b,i,id) {
  const host=b.get('panelBody');
  const options=Array.from(host.innerHTML.matchAll(/<select data-slot="(\d)"[^>]*>(.*?)<\/select>/gs));
  equal(options.length,3);
  ok(options[i][2].includes('value="'+id+'"'),id+' not offered on '+i);
  host.firstElementChild.onchange({target:{dataset:{slot:String(i)},value:id}});
}
function press(b,i,pointer) {
  if (!pointer) return b.key('Digit'+(i+1));
  const node=b.get('dock').children[i];
  node.onpointerdown({button:0,pointerId:8,preventDefault(){}});
  b.window.onpointerup({pointerId:8});
}
function showTier(b,tier) {
  b.ui.setPlayerTier(tier);
  b.ui.open('skills');
  button(b,'panelBody','tiers');
}
const track = a => A.tierGuide.disciplines.find(d=>d.storyId===a.element).id;
let launches=0;
// The normal three pickers and both input devices reach every approved path.
for (const row of library.combos) {
  const active = 'skill.'+row.id;
  const keys = row.path.length===3 ? row.path :
    [...row.path,A.catalog.policy.slots.find(id=>!row.path.includes(id))];
  for (const slots of permutations(keys)) for (const pointer of [false,true]) {
    const b=browser(), game=b.ui.game;
    b.ui.setPlayerTier(row.tier);
    b.ui.open('skills');
    for (const [i,id] of slots.entries()) choose(b,i,id);
    deepEqual(game.config.slots,slots);
    ok(game.gate(active).ok,active);
    ok(b.get('panelBody').innerHTML.includes('data-route="'+active+'"'));
    const order=row.path.map(id=>slots.indexOf(id));
    const hint=b.get('pathHint').textContent;
    ok(hint.includes(row.name) && hint.includes(order.map(i=>i+1).join(' → ')),hint);
    b.ui.close();
    for (const i of order) press(b,i,pointer);
    const last=game.state.history.at(-1);
    equal(last.routeId,active);
    equal(last.abilityId,row.path.at(-1));
    ok(!game.state.practiceId && game.state.practiceCast.learned);
    equal(b.get('pathHint').textContent,'连招 · '+row.name);
    launches++;
  }
  // Leave the buffered launches above intact. Wait for each real prompt as
  // well, with slot 3 in the middle and slot 1 at the end of every long path.
  for (const focus of [true,false]) {
    const b=browser(), game=b.ui.game, long=row.path.length===3;
    const slots=[row.path.at(-1),row.path[0],long ? row.path[1] : null];
    b.ui.configure({tier:row.tier,slots,weights:{slide:0},window:61});
    if (!focus) b.ui.toggleFocus();
    press(b,1,false);
    for (const [index,id] of row.path.slice(1).entries()) {
      const slot=slots.indexOf(id), slow=focus && long && index===1;
      for (let n=0;n<240 && !game.offer()?.keys.includes(slot);n++) game.step();
      b.expectCue(slot,slow);
      if (slow) equal(game.offer().total,61);
      else ok(game.offer().total<=12);
      const tick=game.state.tick;
      game.step(); b.expectCue(slot,slow);
      equal(game.state.tick-tick,slow?0:1);
      game.step(game.offer().left-1); b.expectCue(slot,slow);
      press(b,slot,index===0);
    }
    equal(game.state.history.at(-1).routeId,active);
    ok(b.get('comboOffer').hidden && b.get('offerGauge').hidden);
  }
  // The same tier browser assigns the combo, preserves compatible slots and
  // restores the previous toggles and keys with the ordinary Undo button.
  const b=browser(), game=b.ui.game;
  b.ui.configure({slots:['jump','dash','attack'],learnedRoutes:{[row.id]:false}});
  showTier(b,row.tier);
  const before=game.config;
  button(b,'tierBody','discipline',track(row));
  if (!b.get('tierBody').innerHTML.includes('data-technique="'+active+'"'))
    b.get('tierBody').firstElementChild.oninput({target:{dataset:{tierFind:''},value:active}});
  button(b,'tierBody','technique',active);
  button(b,'tierFoot','tier-apply');
  ok(game.gate(active).ok);
  for (const [i,id] of before.slots.entries()) if (row.path.includes(id)) equal(game.config.slots[i],id);
  equal(game.config.mode,before.mode);
  equal(game.config.tier,before.tier);
  ok(!b.get('undoKit').hidden);
  b.get('undoKit').onclick();
  deepEqual(game.config,before);
}

for (const ability of library.abilities) {
  const b=browser(), game=b.ui.game;
  showTier(b,ability.tier);
  button(b,'tierBody','discipline',track(ability));
  if (!b.get('tierBody').innerHTML.includes('data-technique="'+ability.id+'"'))
    b.get('tierBody').firstElementChild.oninput({target:{dataset:{tierFind:''},value:ability.id}});
  button(b,'tierBody','technique',ability.id);
  button(b,'tierFoot','tier-slot','1');
  button(b,'tierFoot','tier-apply');
  equal(game.config.slots[1],ability.id);
  ok(b.get('dock').children[1].title.includes(ability.name));
  b.key('ArrowDown');
  equal(game.state.history.at(-1).abilityId,ability.id);
  equal(game.state.history.at(-1).routeId,null);
  equal(b.get('pathHint').textContent,ability.name);
  b.ui.reset();
  b.ui.setPlayerTier(ability.tier-1);
  ok(!game.gate(ability.id).ok);
  b.ui.open('skills');
  ok(b.get('panelBody').innerHTML.includes(ability.name));
  b.key('Digit2');
  ok(!game.state.practiceCast);
  ok(!b.get('dock').children[1].classList.contains('fired'));
  equal(game.state.events.at(-1).type,'rejected');
}

// A hit or even a long visual trail is independent of press acceptance.
// Follow the actual input lock, so a shorter recovery keeps this check valid.
{
  const b=browser(), game=b.ui.game;
  b.ui.configure({tier:5,slots:['orb','dash','jump']});
  press(b,0,false);
  game.step(1);
  press(b,1,true);
  equal(game.state.inputSeq,1);
  ok(!b.get('dock').children[1].classList.contains('fired'));
  equal(b.get('notice').textContent,game.state.events.at(-1).text);
  for (let i=0;i<240 && game.state.practiceCast;i++) game.step();
  press(b,1,false);
  equal(game.state.inputSeq,2);
  ok(b.get('dock').children[1].classList.contains('fired'));
}

{
  const b=browser(), game=b.ui.game, row=library.combo('thunder');
  showTier(b,5);
  const host=b.get('tierBody');
  match(host.innerHTML,/data-tier-find/);
  host.firstElementChild.oninput({target:{dataset:{tierFind:''},value:'贯星雷梭'}});
  match(b.get('tierFoot').innerHTML,/<b>贯星雷梭 · /);
  host.firstElementChild.oninput({target:{dataset:{tierFind:''},value:row.name}});
  button(b,'tierBody','technique','skill.thunder');
  button(b,'tierFoot','tier-apply');
  const slots=game.config.slots;
  b.ui.open('skills');
  button(b,'panelBody','route','skill.thunder');
  ok(!game.gate('skill.thunder').ok);
  equal(game.config.learnedRoutes.thunder,false);
  const restored=browser(b.storage);
  restored.ui.setPlayerTier(5);
  deepEqual(restored.ui.game.config.slots,slots);
  equal(restored.ui.game.config.learnedRoutes.thunder,false);
  button(b,'panelBody','route','skill.thunder');
  ok(game.gate('skill.thunder').ok);
  const creative=game.config;
  b.ui.switchMode('growth');
  showTier(b,5);
  const rules=game.config;
  button(b,'tierBody','discipline','thunder');
  button(b,'tierBody','technique','skill.thunder');
  doesNotMatch(b.get('tierFoot').innerHTML,/data-tier-apply/);
  match(b.get('tierFoot').innerHTML,/规则模式 · 只读/);
  deepEqual(game.config,rules);
  b.ui.close();
  b.ui.switchMode('free');
  deepEqual(game.config,creative);
  b.ui.reset();
  for (const [n,id] of row.path.entries()) {
    const i=slots.indexOf(id);
    if (n) {
      for (let t=0;t<240 && !game.offer()?.keys.includes(i);t++) game.step();
      b.expectCue(i,n===2);
    }
    press(b,i,n%2);
  }
  equal(game.state.history.at(-1).routeId,'skill.thunder');
  game.step(10);
  const tape=game.tape();
  ok(!tape.commands.some(c=>c.type==='practice'));
  b.ui.play(tape);
  ok(b.ui.watching);
  deepEqual(b.ui.game.config.slots,slots);
  b.ui.leaveReplay();
  deepEqual(game.config,creative);
}
{
  const b=browser(), g=b.ui.game;
  b.ui.setPlayerTier(2);
  b.ui.open('skills');
  const before=g.config;
  match(b.get('panelBody').innerHTML,/缺少缠藤/);
  button(b,'panelBody','equip','skill.briar');
  equal(g.config.slots[0],'dash');
  ok(g.gate('skill.briar').ok);
  b.get('undoKit').onclick();
  deepEqual(g.config,before);
  // A take from the old picker retains its own labels during playback only.
  const old=A.create({config:{guided:true,mode:'free',tier:4}});
  ok(old.practice('orb'));
  ok(old.press(1));
  old.step(10);
  b.ui.play(old.tape());
  match(b.get('dock').children[1].title,/掌中孕风/);
  b.ui.leaveReplay();
  match(b.get('dock').children[1].title,/攻击/);
  deepEqual(g.config,before);
}
// Scale the browser with inert index entries. Select a real approved ability
// near the end and verify the requested destination survives the search.
{
  const extras=Array.from({length:400},(_,i)=>({...library.ability('briarbind'),
    id:'fixture-'+i,name:'临时选项 '+i,tier:5}));
  const abilities=extras.concat(library.abilities);
  const byId=new Map(abilities.map(a=>[a.id,a]));
  try {
    A.skillLibrary={...library,abilities,ability:id=>byId.get(id)};
    const b=browser();
    b.ui.setPlayerTier(5);
    b.ui.open('skills');
    const panel=b.get('panelBody');
    ok((panel.innerHTML.match(/<option /g)||[]).length<100);
    choose(b,1,':browse');
    const body=b.get('tierBody');
    button(b,'tierBody','discipline','wood');
    ok((body.innerHTML.match(/data-technique=/g)||[]).length<=9);
    button(b,'tierBody','single-turn','1');
    match(body.innerHTML,/data-technique="fixture-6"/);
    body.firstElementChild.oninput({target:{dataset:{tierFind:''},value:'briarbind'}});
    button(b,'tierBody','technique','briarbind');
    button(b,'tierFoot','tier-apply');
    equal(b.ui.game.config.slots[1],'briarbind');
    b.ui.open('skills');
    match(panel.innerHTML,/value="briarbind" selected/);
  } finally { A.skillLibrary=library; }
}
console.log('Arena slot UI passed',library.abilities.length,'singles,',library.combos.length,
  'combos,',launches,'keyboard/pointer casts, tier gates, hints, search, undo, profiles and replay.');
