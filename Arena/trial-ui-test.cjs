// Load the same street modules as the desktop, then drive the real drawer,
// skill dock and clock through the in-memory input adapter.
'use strict';
const fs=require('node:fs'), path=require('node:path');
const {ok,equal,deepEqual,match,doesNotMatch}=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of html.matchAll(/<script src="([^"]+)"/g)) {
  if (src.startsWith('ui/')) break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena, browser=require('./input-test.cjs');
const approved=A.skillLibrary, decisions=A.artLibrary;
const families=A.trials.list();
for (const id of ['windstep','strata','metal','cinder','rising','briar','thunder','tide'])
  ok(families.some(row=>row.id===id),id);
match(html,/id="trialStatus"/);
match(html,/id="endTrial"/);

function choose(b,group,branch=group) {
  b.ui.open('skills');
  const host=b.get('panelBody');
  const attr='data-trial="'+group+'" data-branch="'+branch+'"';
  const tag=Array.from(host.innerHTML.matchAll(/<button\b([^>]*)>/g),m=>m[1]).find(s=>s.includes(attr));
  ok(tag,attr);
  doesNotMatch(tag,/\bdisabled\b/);
  const dataset={trial:group,branch};
  host.firstElementChild.onclick({target:{closest:selector=>selector==='button'?{dataset}:null}});
  equal(b.ui.trial?.branchId,branch,b.get('notice').textContent);
  equal(b.ui.panel,'');
  ok(!b.get('trialStatus').hidden);
  equal(b.ui.game.state.inputSeq,0);
  equal(b.ui.game.state.history.length,0);
  return b.ui.game;
}
function swap(b,i,id) {
  b.ui.open('skills');
  const host=b.get('panelBody');
  const select=Array.from(host.innerHTML.matchAll(/<select data-slot="(\d)"[^>]*>(.*?)<\/select>/gs));
  equal(select.length,3);
  ok(select[i][2].includes('value="'+id+'"'));
  host.firstElementChild.onchange({target:{dataset:{slot:String(i)},value:id}});
  b.ui.close();
}
function touch(b,i) {
  const node=b.get('dock').children[i];
  node.onpointerdown({button:0,pointerId:6,preventDefault(){}});
  b.window.onpointerup({pointerId:6});
  node.onclick({detail:1}); // synthetic click following a pointer tap
}

function waitForCue(b,slot,slow) {
  const game=b.ui.game;
  for (let i=0;i<260 && !game.offer()?.keys.includes(slot);i++) game.step();
  b.expectCue(slot,slow);
}

// A trial can be entered from either profile. The original street and its
// undo snapshot must survive candidate changes, swap, reset and focus edits.
for (const mode of ['free','growth']) {
  const b=browser(), {ui,get,key,storage}=b, original=ui.game;
  ui.configure({tier:5,slots:['jump','attack','dash'],learnedRoutes:{thunder:false}});
  ui.switchMode(mode);
  const prior=original.config;
  if (mode==='free') ui.tryKit({slots:['dash','jump','attack']},'测试');
  ui.setTools({paused:true,speed:.5,debug:true});
  const profile=original.config, state=original.state, backup=original.tape();
  const saved=[...storage];
  const t=choose(b,'thunder');
  equal(ui.reloadConfig,profile);
  ok(t!==original && !ui.paused && get('undoKit').hidden);
  deepEqual(t.config.slots,['thunderseed','dash','thunderfall']);
  equal(t.state.mapId,state.mapId);
  deepEqual(t.state.targets.map(p=>[p.x,p.y]),state.targets.map(p=>[p.x,p.y]));
  b.wait(100); b.draw();
  equal(t.state.inputSeq,0);
  key('KeyD',true,false); b.wait(100); key('KeyD',false,true);
  ok(t.state.player.x>state.player.x);
  swap(b,0,'thunderfall');
  deepEqual(t.config.slots,['thunderfall','dash','thunderseed']);
  match(get('pathHint').textContent,/3 → 2 → 1/);
  key('Numpad3'); waitForCue(b,1,false);
  touch(b,1); waitForCue(b,0,true);
  key('ArrowLeft');
  equal(t.state.history.at(-1).routeId,'skill.thunder');
  match(get('pathHint').textContent,/3 → 2 → 1/);
  ok(get('comboOffer').hidden);
  ui.toggleFocus();
  equal(t.config.focus,false);
  ui.setTools({speed:1,debug:false});
  key('KeyR');
  equal(t.config.trialId,'thunder');
  equal(t.config.slots[0],'thunderfall');
  key('Digit1'); key('F8'); key('F9');
  equal(t.state.inputSeq,1);
  ui.open('records');
  doesNotMatch(get('panelBody').innerHTML,/id="capture"|id="exportTape"/);
  ui.play(backup);
  equal(ui.game,t);
  ok(!ui.watching);
  ui.switchMode('growth');
  ui.setPlayerTier(0);
  equal(t.config.tier,5);
  ui.configure({slots:['attack','jump','dash']});
  equal(t.config.slots[0],'thunderfall');
  const other=choose(b,'briar','briarbind');
  equal(other.config.focus,false);
  equal(other.config.slots[0],'briarbind');
  ok(t.state.paused);
  equal(ui.reloadConfig,profile);
  get('endTrial').onclick();
  equal(ui.trial,null);
  equal(ui.game,original);
  equal(ui.game.config,profile);
  equal(ui.game.state,state);
  deepEqual(original.tape(),backup);
  ok(ui.paused && ui.debug && ui.speed===.5 && get('trialStatus').hidden);
  deepEqual([...storage],saved);
  if (mode==='free') {
    ok(!get('undoKit').hidden);
    get('undoKit').onclick();
    deepEqual(original.config,prior);
  }
}

// A desktop update can still be inspected and cancelled. Its reload source
// is the original kit even while a pending revision is on screen.
{
  let desktopEvent;
  const b=browser(new Map(),{listen(receive){desktopEvent=receive;}});
  const {ui,get}=b;
  ui.configure({tier:5,slots:['jump','attack','dash']});
  const original=ui.game;
  const trial=choose(b,'tide');
  desktopEvent({type:'routes',changed:true,revision:'test',summary:'测试更新'});
  ok(!get('routeUpdate').hidden && !get('routeUpdate').disabled);
  get('routeUpdate').onclick();
  match(get('tuneBody').innerHTML,/试招将结束/);
  equal(ui.reloadConfig,original.config);
  get('cancelRoutes').onclick();
  equal(ui.game,trial);
  ui.endTrial();
  equal(ui.game,original);
}

// Reject missing dependencies before disposing a working street. A separate
// approved revision remains independently available.
{
  const b=browser(), {ui,get}=b, original=ui.game;
  const working=choose(b,'rising','orb');
  const handlers=A.trialDelivery;
  try {
    A.trialDelivery={...handlers,advance:undefined};
    ui.open('skills');
    const panel=get('panelBody').innerHTML;
    match(panel,/data-branch="strata"[^>]+disabled/);
    match(panel,/缺少街区判定处理器 strata/);
    equal(ui.beginTrial('strata'),false);
    match(get('notice').textContent,/缺少街区判定处理器/);
    equal(ui.game,working);
    ok(!working.state.paused);
    equal(ui.beginTrial('metal','cinderdash'),false);
    equal(ui.game,working);
  } finally {A.trialDelivery=handlers;}
  ui.endTrial();
  equal(ui.game,original);
  b.key('F8');
  equal(ui.beginTrial('thunder'),false);
  b.key('Digit2'); b.wait(30); b.draw(); b.key('F8');
  ui.play(original.tape());
  equal(ui.beginTrial('briar'),false);
  ui.leaveReplay();
  equal(ui.game,original);
}

// An earlier formation is not a third command in a new armed attack. Keep
// the two real keys visible after the body releases, until the hint expires.
{
  const b=browser(), game=choose(b,'metal','metalcut');
  b.key('Digit1');
  for (let i=0;i<240 && game.state.practiceCast;i++) game.step();
  ok(game.state.saber);
  touch(b,1);
  waitForCue(b,2,false);
  b.key('Digit3');
  const label=b.get('pathHint').textContent;
  match(label,/ · 2 → 3$/);
  for (let i=0;i<110 && game.state.practiceCast;i++) game.step();
  ok(!game.state.practiceCast);
  b.draw();
  equal(b.get('pathHint').textContent,label);
  b.ui.endTrial();
}

// A state branch equips the complete trial. At rest show just the live
// continuation, including a player rebind. Expiry restores the full path.
{
  const b=browser(),{ui,get}=b;
  ui.open('skills');
  const host=get('panelBody');
  const folds=Array.from(host.innerHTML.matchAll(/<details class="sk-state"[^>]*>([\s\S]*?)<\/details>/g),m=>m[1]);
  const blade=folds.find(part=>part.includes('状态派生 · 持刀'));
  const fire=folds.find(part=>part.includes('状态派生 · 附身'));
  ok(blade && fire);
  equal((blade.match(/>保留</g)||[]).length,3);
  equal((fire.match(/>消耗</g)||[]).length,1);
  match(fire,/最长 6 秒/);
  match(fire,/data-trial="cinder" data-branch="cinder"[\s\S]*?跳跃 → 攻击[\s\S]*?焰凰掠地[\s\S]*?>消耗</);
  const dataset={trial:'cinder',branch:'cinder'};
  host.firstElementChild.onclick({target:{closest:selector=>selector==='button'?{dataset}:null}});
  const g=ui.game;
  equal(g.config.tier,4);
  swap(b,0,'attack');
  b.key('Digit3');g.step(80);b.draw();
  match(get('pathHint').textContent,/附身 · [\d.]+ 秒 · 2 → 1$/);
  g.step(g.state.coat.until-g.state.tick);b.draw();
  match(get('pathHint').textContent,/焰凰掠地 · 3 → 2 → 1$/);
  ui.endTrial();
  const m=choose(b,'metal');
  equal(m.config.tier,3);
  b.key('Digit1');m.step(80);b.draw();
  equal(get('pathHint').textContent,'持刀 · 2 → 3');
  b.key('Digit2');waitForCue(b,2,false);b.key('Digit3');
  m.step(160);b.draw();
  equal(get('pathHint').textContent,'持刀 · 2 → 3');
  ok(m.state.saber);
  ui.endTrial();
}

// A short cut with a physical spare key never advertises a third action.
// The same prefix on the full path retains the fallback if the cue expires.
{
  const b=browser();
  for (const cut of ['cinderjump','cinder']) {
    const g=choose(b,'cinder',cut);
    b.key('Digit1'); touch(b,1);
    let slowed=false;
    for (let i=0;i<360 && g.state.practiceCast;i++) {
      if(g.offer()?.rate<1) slowed=true;
      g.step();
    }
    equal(slowed,cut==='cinder');
    equal(g.state.history.at(-1).routeId,'skill.cinderjump');
    equal(g.state.inputSeq,2);
    ok(!g.state.practiceCast);
  }
  b.ui.endTrial();
}

let casts=0;
for (const group of families) {
  equal(group.branches[0].id,group.id);
  for (const row of group.branches) {
    deepEqual(row.errors,[],row.id+' · '+row.errors.join(' / '));
    for (const reversed of [false,true]) {
      const b=browser(), {ui,get,key}=b, original=ui.game;
      const game=choose(b,group.id,row.id);
      const s=game.state;
      equal(game.config.trialId,group.id);
      equal(game.library,ui.trial.library);
      equal(game.library,A.libraryFor(game.config));
      deepEqual(game.config.slots.slice(0,row.path.length),row.path);
      if (reversed) swap(b,0,game.config.slots[2]);
      const order=row.path.map(id=>game.config.slots.indexOf(id));
      const keys=order.map(i=>i+1).join(' → ');
      ok(get('pathHint').textContent.includes(keys));
      for (const [n,slot] of order.entries()) {
        const button=get('dock').children[slot];
        const label=game.library.ability(row.path[n])?.name ||
          A.catalog.abilities.find(a=>a.id===row.path[n]).name;
        ok(button.title.includes(label));
        if (reversed) {
          if (n) waitForCue(b,slot,n===2);
          touch(b,slot);
        } else key('Digit'+(slot+1));
        equal(s.inputSeq,n+1,row.id);
        ok(button.classList.contains('fired'));
      }
      equal(s.history.at(-1).routeId,row.path.length===1 ? null : 'skill.'+row.id,row.id);
      ok(get('pathHint').textContent.includes(keys),row.id);
      equal(game.offer()?.rate<1,false);
      game.step(2);
      ok(s.tick>0);
      ui.endTrial();
      equal(ui.game,original);
      equal(original.state.inputSeq,0);
      equal(A.skillLibrary,approved);
      equal(A.artLibrary,decisions);
      if (!group.revision) ok(!approved.combo(row.id) && !approved.ability(row.id));
      equal(b.storage.size,0);
      casts++;
    }
  }
}
console.log('Arena pending UI passed',families.length,'families,',casts,'manual keyboard/pointer casts and isolated restoration.');
