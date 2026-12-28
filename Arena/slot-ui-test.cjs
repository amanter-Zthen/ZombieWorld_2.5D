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
for (const id of ['orb','quake','windpunch','briarbind','thunderseed','thunderfall','tidecall',
  'stratalift','stratabreak','metalform','cindercoat','windstepbase','lance','edgecall','geyser'])
  ok(library.ability(id),id);
for (const id of ['rising','falling','drive','briar','thunder','tide','strata','metal','metalstrike',
  'metalcut','cinder','cinderjump','cinderstrike','cinderdash','windstep','vault','breaker','updraft']) ok(library.combo(id),id);
for (const id of ['rising','orb','briar','thunder','tide'])
  ok(A.artLibrary.find(row=>row.id===id)?.acceptedRevision>0,id);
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
  const target={dataset,closest:selector=>selector==='button'?target:null};
  host.firstElementChild.onclick({target});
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
// Equipping keeps the tier browser. A phone must give the street back
// enough room to advance, accept input and expose a second selection.
for (const small of [false,true]) {
  const b=browser(new Map(),undefined,small), {ui,get,key,draw,wait}=b;
  showTier(b,2);
  const tier=get('tierBody'), footer=get('tierFoot');
  button(b,'tierBody','technique','rising');
  tier.scrollTop=118;footer.scrollTop=23;
  wait(50);draw();
  if(small)equal(ui.game.state.clock,0);
  for(const id of ['rising','falling']) {
    button(b,'tierBody','technique',id);
    button(b,'tierFoot','tier-apply');
    equal(ui.panel,'skills');equal(get('drawer').hidden,false);
    equal(get('tierView').hidden,false);ok(get('panelBody').hidden);
    ok(get('arena').classList.contains('tier-open'));
    ok(!get('arena').classList.contains('tier-selecting'));
    equal(tier.scrollTop,118);equal(footer.scrollTop,23);
    get('immersion').onclick();equal(ui.panel,'');
    key('KeyH');equal(ui.panel,'skills');equal(get('tierView').hidden,false);
    equal(tier.scrollTop,118);equal(footer.scrollTop,23);
    const before=ui.game.state.clock;
    key('Digit1');wait(50);draw();
    ok(ui.game.state.clock>before && ui.game.state.inputSeq>0);
    key('KeyR');equal(ui.panel,'skills');equal(get('tierView').hidden,false);
  }
  key('Escape');equal(ui.panel,'skills');ok(get('tierView').hidden);
  get('closePanel').onclick();equal(ui.panel,'');ok(get('drawer').hidden);
}
// A proposed feel classification cannot raise the live gate or replace
// either elemental recipe with its older, all-body namesake.
for (const [id,order] of [['rising',[0,2,1]],['falling',[2,0,1]]]) {
  const b=browser(), {ui,get}=b, game=ui.game;
  ui.setPlayerTier(0);
  ok(!game.gate(id).ok);
  ui.setPlayerTier(1);
  ui.open('skills');
  const panel=get('panelBody').innerHTML;
  match(panel,/data-intent="board"[^>]*>元素印象/);
  match(panel.split('data-route="'+id+'"')[1].split('</button>')[0],/体术 · 暂定 K2 · 基础三连 · K1 起可试/);
  button(b,'panelBody','tiers');
  button(b,'tierBody','technique',id);
  match(get('tierBody').innerHTML,/纯体术，创造模式 K1 起可试/);
  button(b,'tierFoot','tier-apply');
  equal(game.config.tier,1);
  deepEqual(game.config.slots,['dash','attack','jump']);
  press(b,order[0]); press(b,order[1]);
  for(let n=0;n<160 && !game.offer()?.keys.includes(order[2]);n++) game.step();
  b.expectCue(order[2],true);
  press(b,order[2],true);
  equal(game.state.history.at(-1).routeId,id);
}
{
  const b=browser(),host=b.get('tierBody');
  showTier(b,4);
  function results(value) {
    host.firstElementChild.oninput({target:{dataset:{tierFind:''},value}});
    return [...host.innerHTML.matchAll(/data-technique="([^"]+)"[^>]*>\s*<small>([^<]+)<\/small>/g)].map(m=>m.slice(1));
  }
  deepEqual(results('上勾气冲'),[['skill.rising','K4 · 风'],['rising','暂定 K2 · 基础三连']]);
  deepEqual(results('坠地震击'),[['skill.falling','K3 · 土石'],['falling','暂定 K2 · 基础三连']]);
  deepEqual(results('掠地棘篱'),[['skill.rootrun','K3 · 木']]);
  deepEqual(results('错金穿阵锥'),[['lance','K2 · 金']]);
  deepEqual(results('错步连环击'),[['skill.vault','K3 · 纯体术']]);
  deepEqual(results('流锋过隙'),[['edgecall','K3 · 金']]);
  deepEqual(results('地火连涌'),[['geyser','K3 · 火']]);
  deepEqual(results('掠水卷潮'),[['skill.breaker','K3 · 水']]);
  deepEqual(results('双焰凌空'),[['skill.updraft','K3 · 火']]);
  deepEqual(results('灼炎斩'),[['emberstock','K3 · 火']]);
  deepEqual(results('基础三连').map(([id])=>id),['rising','falling']);
  deepEqual(results('凌空飞撞'),[]);
}
// A banked single keeps its timer and return hint across a slot change.
for(const outcome of ['punch','kick','sweep']){
  const b=browser(),{ui,get,draw}=b,g=ui.game;
  const caption=()=>get('playerTiers').querySelector(':scope > span').textContent;
  ui.configure({tier:3,slots:['emberstock','attack','dash'],weights:{punch:0,kick:0,sweep:0,[outcome]:100}});
  for(const target of [...g.state.targets])ok(g.remove(target.id));
  press(b,0,false);g.step(48);draw();
  equal(caption(),'焰刃 ×3 5.0 秒');
  match(get('pathHint').textContent,/再按 1 回斩$/);
  ui.configure({slots:['dash','attack','emberstock']});draw();
  match(get('pathHint').textContent,/再按 3 回斩$/);
  ok(g.place(g.state.player.x+28,g.state.player.y));
  press(b,1,true);g.step();
  equal(g.state.action.outcomeId,outcome);
  for(let i=0;i<60 && (g.state.action || g.state.stop);i++)g.step();
  ok(!g.state.action && !g.state.stop);
  draw();
  match(caption(),/焰刃 ×2/);
  press(b,2,false);
  equal(g.state.practiceCast.variant,1);
  equal(g.state.practiceCast.stock,2);
  g.step(3);draw();
  equal(g.state.sequence.variant,1);
  equal(caption(),'阶位');
}
// Drive and a learned triple can claim the same second press. Select each
// in turn from both menus, then follow the real prompt on remapped keys.
for (const id of ['vault','crag']) for (const menu of ['tiers','skills']) {
  const b=browser(),{ui,get}=b,game=ui.game, row=library.combo(id);
  const slots=[row.path[2],'dash','attack'],active='skill.'+id;
  ui.configure({tier:row.tier,slots,weights:{rush:100,slide:0}});
  const before=game.config;
  for (const learned of [false,true]) {
    const selected=learned?active:'drive';
    ui.reset();
    ui.open('skills');
    const host=get('panelBody');
    const checked=key=>{
      const tag=[...host.innerHTML.matchAll(/<button\b[^>]+>/g)].find(([s])=>s.includes('data-route="'+key+'"'));
      ok(tag,key);
      return tag[0].includes('aria-checked="true"');
    };
    equal(checked('drive'),learned);
    equal(checked(active),!learned);
    if (menu==='tiers') {
      button(b,'panelBody','tiers');
      get('tierBody').firstElementChild.oninput({target:{dataset:{tierFind:''},value:selected}});
      button(b,'tierBody','technique',selected);
      if (!learned) ok(get('tierFoot').innerHTML.includes('关闭'+row.name));
      button(b,'tierFoot','tier-apply');
    } else button(b,'panelBody','route',selected);
    ui.close();
    equal(game.gate(active).ok,learned);
    deepEqual(game.config.slots,slots);
    deepEqual(game.config.weights,before.weights);
    deepEqual(game.config.learnedRoutes,{...before.learnedRoutes,[id]:learned});
    press(b,1,false);
    for (const key of learned?[2,0]:[2]) {
      for(let n=0;n<180&&!game.offer()?.keys.includes(key);n++) game.step();
      b.expectCue(key,key===0);
      press(b,key,key===2);
    }
    equal(game.state.history.at(-1).routeId,selected);
    game.step(240);
    deepEqual(game.state.events.filter(e=>e.type==='route').map(e=>e.routeId),[selected]);
    ok(!game.state.practiceCast && !game.offer());
  }
}
// Filling an empty slot can make a learned rival eligible for the first
// time. Resolve the preview against the new keys and undo both switches.
{
  const b=browser(),{ui,get}=b,game=ui.game;
  ui.configure({tier:3,slots:['jump','attack',null],routes:{drive:false},weights:{rush:0,slide:100}});
  const before=game.config;
  showTier(b,3);
  get('tierBody').firstElementChild.oninput({target:{dataset:{tierFind:''},value:'drive'}});
  button(b,'tierBody','technique','drive');
  match(get('tierFoot').innerHTML,/关闭错步连环击/);
  button(b,'tierFoot','tier-apply');
  deepEqual(game.config.slots,['jump','attack','dash']);
  ok(game.gate('drive').ok && !game.gate('skill.vault').ok);
  press(b,2,true);
  for (let i=0;i<180&&!game.offer()?.keys.includes(1);i++) game.step();
  b.expectCue(1,false);
  press(b,1,false);
  equal(game.state.history.at(-1).routeId,'drive');
  get('undoKit').onclick();
  deepEqual(game.config,before);
}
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
      else if (library.ability(id)?.airStep) {
        // The physical jump offers the independent rise until landing.
        const jump=A.motionById(game.state.action.motionId);
        equal(game.offer().total,jump.wind+jump.active);
      }
      else ok(game.offer().total<=12);
      const tick=game.state.tick;
      game.step(); b.expectCue(slot,slow);
      equal(game.state.tick-tick,slow?0:1);
      // The water slide can hit during the final decision. Impact stop
      // hides the prompt and pauses its budget; resume on the same pose.
      for(let left=game.offer().left;left>1;left--) {
        game.step();
        if(game.state.stop) {
          const pose=game.state.tick;
          b.draw();
          ok(b.get('comboOffer').hidden);
          game.step(game.state.stop);
          equal(game.state.tick,pose);
        }
        equal(game.offer()?.left,left-1,row.id);
      }
      b.expectCue(slot,slow);
      press(b,slot,index===0);
    }
    equal(game.state.history.at(-1).routeId,active);
    ok(b.get('comboOffer').hidden && b.get('offerGauge').hidden);
  }
  // The same tier browser assigns the combo, preserves compatible slots and
  // restores the previous toggles and keys with the ordinary Undo button.
  const b=browser(), game=b.ui.game;
  b.ui.configure({slots:['jump','dash','attack'],learnedRoutes:{[row.id]:false},
    weights:{rush:31,slide:69,punch:54,kick:33,sweep:13}});
  showTier(b,row.tier);
  const before=game.config;
  button(b,'tierBody','discipline',track(row));
  if (!b.get('tierBody').innerHTML.includes('data-technique="'+active+'"'))
    b.get('tierBody').firstElementChild.oninput({target:{dataset:{tierFind:''},value:active}});
  button(b,'tierBody','technique',active);
  const detail=b.get('tierBody').innerHTML;
  ok(detail.includes('K'+row.tier+' 起 · '),row.id);
  if (row.ownerId!==row.id && row.ownerId)
    ok(detail.includes('关联连招 · '+A.artLibrary.find(r=>r.id===row.ownerId).title),row.id);
  doesNotMatch(detail,/<p class="tg-description">第 [123] 键/);
  button(b,'tierFoot','tier-apply');
  ok(game.gate(active).ok);
  equal(b.ui.game,game);
  equal(b.ui.trial,null);
  equal(game.state.inputSeq,0);
  deepEqual(game.config.weights,before.weights);
  const mapped=row.path.map(id=>game.config.slots.indexOf(id));
  deepEqual([...b.get('trialCue').innerHTML.matchAll(/data-key="(\d)"/g)].map(m=>+m[1]-1),mapped);
  for (const [i,id] of before.slots.entries()) if (row.path.includes(id)) equal(game.config.slots[i],id);
  equal(game.config.mode,before.mode);
  equal(game.config.tier,before.tier);
  ok(!b.get('undoKit').hidden);
  for (const [index,slot] of mapped.entries()) press(b,slot,index===1);
  equal(game.state.history.at(-1).routeId,active,row.id);
  b.get('undoKit').onclick();
  deepEqual(game.config,before);
}

// A temporary fire trial must give back the exact airborne cast, including
// the consumed presses and the single-hit branch when the dash expires.
for (const full of [false,true]) {
  const b=browser(),{ui,get}=b,game=ui.game,s=game.state;
  const slots=full?['dash','jump','kiln']:['jump','kiln','dash'];
  ui.configure({tier:3,slots});
  for(const t of [...s.targets]) ok(game.remove(t.id));
  const target=game.place(s.player.x+82,s.player.y);
  ok(target && game.gate('skill.updraft').ok);
  press(b,slots.indexOf('jump'),false);
  for(const id of ['kiln','dash']) {
    const key=slots.indexOf(id);
    for(let n=0;n<80&&!game.offer()?.keys.includes(key);n++) game.step();
    b.expectCue(key,id==='dash');
    if(id==='kiln'||full) press(b,key,id==='kiln');
  }
  for(let n=0;n<180&&s.sequence?.t!==46;n++) game.step();
  equal(s.sequence?.t,46);
  equal(!!s.sequence.airFallback,!full);
  ok(!s.sequence.trial && s.player.z>0 && !game.offer());
  equal(s.hits,1);
  const snapshot=()=>JSON.stringify([game.state,game.config,game.tape()]),before=snapshot();
  ui.open('skills');
  doesNotMatch(get('panelBody').innerHTML,/data-trial="updraft"/);
  ok(ui.beginTrial('sunfall'));
  ok(ui.game!==game && ui.trial.id==='sunfall');
  press(b,0,false);
  ui.game.step(2);
  equal(ui.game.state.inputSeq,1);
  get('endTrial').onclick();
  equal(ui.game,game);
  equal(ui.trial,null);
  equal(snapshot(),before);
  ui.close();
  game.step(340);
  const hits=s.events.filter(e=>e.type==='resolved_damage_or_control');
  deepEqual(hits.map(e=>[e.tick,e.outcomeId,e.group,e.targetId]),full?
    Array.from({length:8},(_,i)=>[44+i*24,'updraft',i+1,target]):[[44,'kiln',1,target]]);
  deepEqual(s.events.filter(e=>e.type==='route').map(e=>e.routeId),full?['skill.updraft']:[]);
  ok(!s.practiceCast && !s.sequence && !s.tails && !s.player.z && !game.offer());
  const tape=game.tape();
  ok(tape.skills.kiln && tape.skills['skill.updraft']);
  ui.play(tape);
  ui.game.step(tape.duration);
  deepEqual(ui.game.state,s);
  ui.leaveReplay();
}

for (const ability of library.abilities) {
  const b=browser(), game=b.ui.game;
  showTier(b,ability.tier);
  button(b,'tierBody','discipline',track(ability));
  if (!b.get('tierBody').innerHTML.includes('data-technique="'+ability.id+'"'))
    b.get('tierBody').firstElementChild.oninput({target:{dataset:{tierFind:''},value:ability.id}});
  button(b,'tierBody','technique',ability.id);
  if (ability.airStep) match(b.get('tierBody').innerHTML,/再次腾空，无需装备攻击/);
  button(b,'tierFoot','tier-slot','1');
  button(b,'tierFoot','tier-apply');
  equal(game.config.slots[1],ability.id);
  ok(b.get('dock').children[1].title.includes(ability.name));
  equal(b.get('dock').children[1].dataset.element,track(ability));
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

// The rise is a use of the single, even without the optional attack. Show
// the remapped key throughout the jump and clear it on landing or acceptance.
for (const finish of ['land','step']) {
  const b=browser(), {ui,get,draw}=b, game=ui.game;
  const single=library.ability('windstepbase'), jump=A.motionById('motion.jump');
  ui.configure({tier:single.tier,slots:[single.id,null,'jump']});
  ok(!game.gate('skill.windstep').ok);
  press(b,2,true);
  game.step(jump.wind+jump.active-1);
  b.expectCue(0,false);
  equal(game.offer().left,1);
  if (finish==='step') {
    press(b,0,false);
    equal(game.state.history.at(-1).abilityId,single.id);
    equal(game.state.history.at(-1).routeId,null);
    ok(game.state.practiceCast.second);
  }
  game.step(); draw();
  ok(!game.offer() && get('comboOffer').hidden && get('offerGauge').hidden);
  for(let i=0;i<200;i++) {
    const {tick,stop}=game.state;
    ok(!game.offer());
    game.step();
    equal(game.state.tick-tick,stop ? 0 : 1);
  }
  draw();
  equal(game.state.player.z,0);
  ok(!game.state.practiceCast);
}

// State links use ordinary learned routes with real equipment and no borrowed
// setup press. Even the full jump/attack path now has just two fresh inputs.
for (const row of library.combos.filter(r=>r.setupId)) {
  const b=browser(), {ui,get}=b, game=ui.game, s=game.state;
  const rule=A.trialDelivery.stateFor(row.setupId), active='skill.'+row.id;
  ui.configure({tier:row.tier,slots:['attack','jump','dash'],
    weights:{rush:25,slide:75,punch:80,kick:15,sweep:5},learnedRoutes:{[row.id]:false}});
  const before=game.config;
  ui.open('skills');
  const folds=[...get('panelBody').innerHTML.matchAll(/<details class="sk-state"[^>]*>([\s\S]*?)<\/details>/g)];
  const fold=folds.find(m=>m[1].includes('状态派生 · '+rule.label))?.[1];
  ok(fold?.includes('data-equip="'+active+'"'),row.id);
  ok(fold.includes('最长 '+rule.ticks/A.Hz+' 秒'));
  doesNotMatch(fold,/data-trial=/);
  button(b,'panelBody','equip',active);
  equal(ui.panel,'skills');equal(get('drawer').hidden,false);
  equal(ui.game,game);
  ok(!ui.trial && game.gate(active).ok && !s.inputSeq);
  deepEqual(game.config.weights,before.weights);
  const order=row.path.map(id=>game.config.slots.indexOf(id));
  press(b,order[0],false);
  game.step(61); b.draw();
  ok(s[rule.field] && !s.practiceCast && get('trialCue').hidden);
  equal(s[rule.field].until-s[rule.field].since,rule.ticks);
  const rest=order.slice(1).map(i=>i+1).join(' → ');
  ok(get('pathHint').textContent.includes(rest),get('pathHint').textContent);
  ok(!get('pathHint').hidden);
  for(const [n,slot] of order.slice(1).entries()) {
    if(n) {
      for(let i=0;i<180 && !game.offer()?.keys.includes(slot);i++) game.step();
      b.expectCue(slot,false);
    }
    press(b,slot,!n);
  }
  equal(s.history.at(-1).routeId,active,row.id);
  ok(get('pathHint').textContent.endsWith(' · '+rest));
  for(let i=0;i<320 && s.practiceCast;i++) game.step();
  equal(!!s[rule.field],row.id!==rule.spend,row.id);
  const tape=game.tape();
  equal(JSON.parse(tape.rules)[0],13);
  ui.play(tape);
  ui.game.step(s.clock); b.draw();
  equal(ui.game.state.history.at(-1).routeId,active);
  deepEqual(ui.game.state[rule.field],s[rule.field]);
  ui.leaveReplay();
  ui.reset();
  ok(!game.state.saber && !game.state.coat);
}

// Select the short jump explicitly with the long finisher still bound.
// Re-equipping the full recipe restores its third cue without changing keys.
{
  const b=browser(),{ui,get}=b, game=ui.game;
  const slots=['attack','cindercoat','jump'];
  ui.configure({tier:4,slots});
  match(get('pathHint').textContent,/焰凰掠地 · 2 → 3 → 1　附焰横扫 · 2 → 1/);
  for(const long of [false,true]) {
    ui.reset();
    const route=long?'cinder':'cinderjump';
    ui.open('skills');
    button(b,'panelBody','equip','skill.'+route);
    deepEqual(game.config.slots,slots);
    equal(game.gate('skill.cinder').ok,long);
    press(b,1,false); press(b,2,true);
    let slowed=false;
    for(let i=0;i<360 && game.state.practiceCast;i++) {
      if(game.offer()?.rate<1) slowed=true;
      game.step();
    }
    equal(slowed,long);
    equal(game.state.history.at(-1).routeId,'skill.cinderjump');
    equal(game.state.inputSeq,2);
    ok(!game.state.practiceCast && game.state.coat);
    b.draw();
    match(get('pathHint').textContent,/附身/);
  }
}

// An active saber keeps its captured appearance across a live tier edit.
// Rebinding changes the actual dismissal key. A new draw uses the new tier.
{
  const b=browser(),{ui,get,key,draw}=b, game=ui.game;
  showTier(b,3);
  button(b,'tierBody','discipline','metal');
  doesNotMatch(get('tierBody').innerHTML,/data-technique="skill.metalcut"|候选 · 未实装<\/span><b>孤锋凝刃/);
  button(b,'tierBody','technique','skill.metal');
  button(b,'tierFoot','tier-apply');
  const initial=game.config.slots.indexOf('metalform');
  press(b,initial,false); game.step(61); draw();
  const held=game.state.saber;
  equal(held.tier,3);
  equal(ui.setPlayerTier(5),true);
  equal(game.state.saber,held);
  const target=(initial+1)%3;
  ui.open('skills'); choose(b,target,'metalform'); ui.close(); draw();
  const hint=get('pathHint'), clock=get('playerTiers').querySelector(':scope > span');
  ok(hint.textContent.includes('再按 '+(target+1)+' 碎刃'));
  match(clock.textContent,/持刀 9\.9 秒/);
  press(b,target,true); game.step(29); draw();
  ok(game.state.saberBreak.manual && !game.state.saber);
  equal(clock.textContent,'阶位');
  game.step(10); draw();
  doesNotMatch(hint.textContent,/碎刃/);
  key('Digit'+(target+1)); game.step(61); draw();
  equal(game.state.saber.tier,5);
  const state=game.state;
  game.step(state.saber.until-state.tick); draw();
  equal(clock.textContent,'阶位');
  ok(!state.saber && !state.saberBreak.manual);
  doesNotMatch(hint.textContent,/碎刃/);
}

// All normal tiers keep the same controls. Do not prompt a held attack
// while it cools down, or hide the separate K4 dash that is still ready.
for (const tier of [3,4,5]) {
  const b=browser(),{ui,get,draw}=b, game=ui.game;
  ui.configure({tier,slots:['attack','dash','metalform'],cooldown:145});
  const tiers=get('playerTiers');
  const caption=()=>tiers.querySelector(':scope > span').textContent;
  const hint=()=>get('pathHint').textContent;
  press(b,2,true); game.step(41); draw();
  equal(game.state.sequence.metalTier,tier);
  equal(game.state.saber.tier,tier);
  equal(caption(),'持刀 10.0 秒');
  equal([...tiers.querySelectorAll('button')].filter(el=>!el.hidden && !el.disabled).length,6);
  ui.setTools({paused:true});
  b.wait(125); draw();
  equal(caption(),'持刀 10.0 秒');
  ui.setTools({paused:false});
  game.step(20); draw();
  for (const variant of [0,1,2,0]) {
    match(hint(),/1 攻击 · 再按 3 碎刃/);
    press(b,0,variant===1);
    equal(game.state.history.at(-1).routeId,'skill.metalstrike');
    equal(game.state.practiceCast.variant,variant);
    const ready=game.state.cooldowns['skill.metalstrike'];
    game.step(ready-game.state.clock-1); draw();
    doesNotMatch(hint(),/1 攻击/);
    equal(hint().includes('2 → 1'),tier>=4);
    game.step(); draw();
  }
}

// Both states can coexist. A shared attack slot follows the same eligibility
// decision as actual combat, including a switch disabled while still armed.
{
  const b=browser(),{ui,get,draw}=b, game=ui.game;
  ui.configure({tier:4,slots:['metalform','cindercoat','attack']});
  press(b,0,false); game.step(61); press(b,1,true); game.step(61); draw();
  const clock=get('playerTiers').querySelector(':scope > span');
  match(clock.textContent,/持刀 .+ 秒\n附身 .+ 秒/);
  match(get('pathHint').textContent,/附身 · 3 攻击 · 再按 1 碎刃/);
  ui.configure({learnedRoutes:{cinderstrike:false}});
  match(get('pathHint').textContent,/持刀 · 3 攻击 · 再按 1 碎刃/);
  press(b,2,false);
  equal(game.state.history.at(-1).routeId,'skill.metalstrike');
  ui.reset();
  equal(clock.textContent,'阶位');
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
