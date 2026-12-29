// Load the same street modules as the desktop, then drive the real drawer,
// skill dock and clock through the in-memory input adapter.
'use strict';
const fs=require('node:fs'), path=require('node:path');
const {loadFixture}=require('./fixture-catalog.cjs');
const {ok,equal,deepEqual,match,doesNotMatch}=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of html.matchAll(/<script src="([^"]+)"/g)) {
  if (src.startsWith('ui/')) break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena, controls=require('./input-test.cjs');
const approved=A.skillLibrary, decisions=A.artLibrary;
// Exercise the private queue against a separate catalog with admissions
// withheld. The actual desktop keeps its final catalog and live handler set.
const draft=loadFixture(rows=>{
  for(let i=rows.length-1;i>=0;i--){
    const row=rows[i];
    if(row.delivery==='authored')rows.splice(i,1);
    else if(row.acceptedRevision>0){row.pendingRevision=true;row.acceptedRevision=0;}
  }
});
const families=draft.trials.list();
function browser(...args) {
  const b=controls(...args);
  b.window.Arena.trials=draft.trials;
  return b;
}
for (const id of ['windstep','strata','metal','cinder','rising','briar','thunder','tide'])
  ok(families.some(row=>row.id===id),id);
match(html,/id="trialStatus"/);
match(html,/id="endTrial"/);

function panelButton(b,attr) {
  const html=b.get('panelBody').innerHTML;
  return Array.from(html.matchAll(/<button\b([^>]*)>/g),m=>m[1]).find(s=>s.includes(attr));
}
function click(b,attr) {
  const host=b.get('panelBody'),tag=panelButton(b,attr),dataset={};
  ok(tag,attr);
  doesNotMatch(tag,/\bdisabled\b/);
  for(const [,key,value] of tag.matchAll(/data-([\w-]+)="([^"]*)"/g))
    dataset[key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=value;
  host.firstElementChild.onclick({target:{closest:selector=>selector==='button'?{dataset}:null}});
}
function page(b,index) {
  while(b.ui.trialPage!==index) {
    const next=b.ui.trialPage+Math.sign(index-b.ui.trialPage);
    click(b,'data-review-page="'+next+'"');
    equal(b.ui.trialPage,next);
  }
}
function reveal(b,group,branch=group) {
  b.ui.open('skills');
  const attr='data-trial="'+group+'" data-branch="'+branch+'"';
  if(panelButton(b,attr)) return attr;
  let family;
  for(let i=0;i<b.ui.trialBatch().pages;i++) {
    page(b,i);
    if(panelButton(b,attr)) return attr;
    if(panelButton(b,'data-trial="'+group+'" data-branch="'+group+'"')) family=i;
  }
  // A shared dependency is available from the importing family as well.
  ok(family!==undefined,attr);
  page(b,family);
  const more='data-review-more="'+group+'"';
  if(!panelButton(b,more).includes('aria-expanded="true"')) click(b,more);
  return 'data-related="'+group+'" data-branch="'+branch+'"';
}
function choose(b,group,branch=group) {
  click(b,reveal(b,group,branch));
  equal(b.ui.trial?.branchId,branch,b.get('notice').textContent);
  equal(b.ui.trial.id,group);
  equal(b.ui.panel,'skills');
  equal(b.get('drawer').hidden,false);
  ok(b.get('arena').classList.contains('is-open'));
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

const decisionsIn=b=>[...b.get('panelBody').innerHTML.matchAll(/data-trial="[^"]+" data-branch="([^"]+)"/g)].map(m=>m[1]);
const arrow=(b,step)=>b.get('trialStatus').children.find(button=>+button.dataset.trialStep===step);
const order=['orb','rising','briarbind','stratalift','metalform','metalcut','cindercoat','cinderjump','tide','windstep'];
const wave=['seedwake','stormline','heelrift','forgepalm','backwash','giltfall','rime','spark'];
const pair=['emberwheel'];
const fireDrafts=['sunfall'];
const priorTen=[...pair,...fireDrafts,...wave];
const wave04=['budtrap','bramble','vinehook','heartwood','undertow','floe','sluice','fountain','scree','keystone',
  'outcrop','drumrock','relay','fulgur','flashpoint','firebrand','firedance','emberwake','rivet','glint'];
const groupButton=id=>'data-review-group="'+id+'"';
function checkPages(b,group,ids) {
  equal(b.ui.trialPage,0);
  const pages=Math.ceil(ids.length/10);
  for(let i=0;i<pages;i++) {
    page(b,i);
    const batch=b.ui.trialBatch(), visible=ids.slice(i*10,i*10+10);
    deepEqual([batch.group,batch.page,batch.offset,batch.total,batch.pages],[group,i,i*10,ids.length,pages]);
    deepEqual(Array.from(batch.items,row=>row.branchId),visible);
    deepEqual(decisionsIn(b),visible);
    for(const [j,id] of visible.entries())
      ok(panelButton(b,'data-branch="'+id+'"').includes('aria-label="第 '+(i*10+j+1)+' 项 · '),id);
    if(pages===1) doesNotMatch(b.get('panelBody').innerHTML,/data-review-page=/);
    else for(const next of [i-1,i+1]) {
      const tag=panelButton(b,'data-review-page="'+next+'"');
      ok(tag);
      equal(/\bdisabled\b/.test(tag),next<0 || next>=pages);
    }
  }
}
// Isolate the shortcuts from the draft scripts currently on disk. Use real
// revision preparation, hotkeys and street sessions with known target paths.
{
  const named=[...priorTen,...wave04];
  const {arts,revisions,reviewOrder}=A, checked=new Set();
  const submit=(id,i)=>({id,ready:i+1,revises:['seedwake','keystone'].includes(id)?'metalcut':'metalform',
    change(){checked.add(id);return {drawLive(){}};}});
  const older=Array.from({length:300},(_,i)=>submit('earlier-'+i,i));
  const staged=named.toReversed().map((id,i)=>submit(id,older.length+i));
  try {
    delete A.reviewOrder;
    A.arts={...arts};
    for(const id of named)delete A.arts[id];
    A.revisions=[...older,...staged];
    const b=controls(), {ui,get}=b, host=ui.game, tape=host.tape(), config=host.config;
    const body=()=>get('panelBody').innerHTML;
    const pick=id=>{
      click(b,groupButton(id));
      match(panelButton(b,groupButton(id)),/data-focus="[^"]+"\s+aria-pressed="true"/);
      equal(ui.trialPage,0);
    };
    const api=b.window.Arena;
    api.trials={...api.trials,list(){throw Error('Group selection inspected every family');}};
    ui.open('skills');
    deepEqual(decisionsIn(b),older.slice(0,10).map(r=>r.id));
    ok(checked.size<=10+named.length,'bounded checks on a large queue');
    match(body(),/role="group" aria-label="待审核分组"/);
    match(body(),/>全部<.*>第四轮 · 20招<.*>第三轮<.*>投稿改作<.*>火系合招</s);
    match(panelButton(b,groupButton('all')),/aria-pressed="true"/);
    page(b,1);
    pick('fire');
    deepEqual(decisionsIn(b),fireDrafts);
    pick('wave03');
    deepEqual(decisionsIn(b),wave);
    doesNotMatch(body(),/data-review-page=|找不到待审核/);
    equal(ui.game,host);equal(ui.trial,null);deepEqual(host.tape(),tape);
    // The shorter trial header removes 85px above the chosen row.
    // Model the rendered markup, independent of the new game instance.
    const list=get('panelBody'), pending=get('.sk-pending');
    list.scrollTop=319;
    pending.open=true;
    pending.getBoundingClientRect=()=>({top:(body().includes('data-end-trial')?270:355)-list.scrollTop});
    const anchor=pending.getBoundingClientRect().top;
    click(b,'data-trial="seedwake"');
    const first=ui.game;
    equal(ui.panel,'skills');equal(get('panelBody').scrollTop,234);
    equal(pending.getBoundingClientRect().top,anchor);
    match(panelButton(b,'data-branch="seedwake"'),/aria-pressed="true"/);
    equal(ui.trial.targetId,'metalcut');
    equal(get('trialSwitch').textContent.split(' ')[0],'1/'+wave.length);
    ok(arrow(b,-1).disabled);
    match(get('pathHint').textContent,/1 → 2 → 3/);
    b.key('Digit1');b.key('Digit2');
    const prefix=first.tape();
    b.key('KeyH');equal(ui.panel,'');deepEqual(first.tape(),prefix);
    b.key('Digit3');b.key('KeyH');
    equal(first.state.history.at(-1).routeId,'skill.metalcut');
    equal(ui.panel,'skills');deepEqual(decisionsIn(b),wave);
    equal(get('panelBody').scrollTop,234);
    swap(b,0,'attack');
    get('trialSwitch').onclick();
    match(panelButton(b,'data-branch="seedwake"'),/3 → 2 → 1/);
    pick('contributions');
    deepEqual(decisionsIn(b),pair);
    equal(ui.game,first);
    ui.close();
    get('trialSwitch').onclick();
    deepEqual(decisionsIn(b),wave);
    pick('all');
    ui.close();
    arrow(b,1).onclick();
    equal(ui.panel,'');ok(get('drawer').hidden);
    equal(ui.trial.branchId,'stormline');
    equal(ui.game.state.inputSeq,0);
    arrow(b,-1).onclick();
    deepEqual(ui.game.config.slots,['attack','dash','metalform']);
    get('trialSwitch').onclick();
    deepEqual(decisionsIn(b),wave);
    pick('contributions');
    click(b,'data-trial="emberwheel"');
    equal(ui.trial.branchId,'emberwheel');
    equal(ui.panel,'skills');deepEqual(decisionsIn(b),pair);
    match(panelButton(b,'data-branch="emberwheel"'),/aria-pressed="true"/);
    match(get('trialSwitch').textContent,/^1\/1/);
    ok(arrow(b,-1).disabled && arrow(b,1).disabled);
    equal(ui.game.state.inputSeq,0);
    // The explicit close/reopen above started a fresh scroll position.
    const exitAnchor=pending.getBoundingClientRect().top;
    get('endTrial').onclick();
    equal(ui.panel,'skills');deepEqual(decisionsIn(b),pair);
    equal(pending.getBoundingClientRect().top,exitAnchor);
    equal(ui.game,host);equal(host.config,config);deepEqual(host.tape(),tape);
    equal(b.storage.size,0);

    // Install in reverse script order. The ten existing review numbers stay
    // fixed, while the fourth wave has its own two pages numbered from one.
    A.revisions=named.map(submit).reverse();
    const {key}=b, badge=get('trialSwitch');
    badge.setAttribute=(name,value)=>{badge[name]=value;};
    ui.refresh();
    pick('all');
    checkPages(b,'all',named);
    key('BracketLeft');key('BracketRight');
    equal(ui.trial,null);equal(ui.game,host);equal(ui.trialPage,2);
    for(const boundary of [10,20]) {
      page(b,boundary/10-1);
      click(b,'data-trial="'+named[boundary-1]+'"');
      ok(arrow(b,-1).title.includes('[') && arrow(b,1).title.includes(']'));
      key('BracketRight');
      equal(ui.trial.branchId,named[boundary]);equal(ui.trialPage,boundary/10);
      equal(badge.textContent,(boundary+1)+'/30 · 待审核 · '+ui.trial.title);
      key('BracketLeft');
      equal(ui.trial.branchId,named[boundary-1]);equal(ui.trialPage,boundary/10-1);
      equal(badge.textContent,boundary+'/30 · 待审核 · '+ui.trial.title);
    }
    pick('wave04');
    checkPages(b,'wave04',wave04);
    click(b,'data-trial="glint"');
    const last=ui.game;
    ok(arrow(b,1).disabled);key('BracketRight');equal(ui.game,last);
    page(b,0);
    click(b,'data-trial="budtrap"');
    const start=ui.game;
    ok(arrow(b,-1).disabled);key('BracketLeft');equal(ui.game,start);

    // Editing, a modal, pause and held keys must not change the attempt.
    click(b,'data-trial="keystone"');
    const cut=ui.game;
    for(const event of [{repeat:true},{isComposing:true},{defaultPrevented:true},{target:{isContentEditable:true}},
      {ctrlKey:true},{altKey:true},{metaKey:true},{shiftKey:true},
      ...['input','select','textarea','[contenteditable=true]'].map(name=>({target:{matches:s=>s.split(',').includes(name)}}))]) {
      b.window.onkeydown({code:'BracketRight',target:get('stage'),preventDefault(){},...event});
      equal(ui.game,cut);
    }
    click(b,'data-intent="board"');
    key('BracketRight');equal(ui.game,cut);
    get('dismissTune').onclick();
    key('Space');ok(ui.paused);
    ok(arrow(b,-1).disabled && arrow(b,1).disabled);
    key('BracketLeft');equal(ui.game,cut);
    key('Space');
    swap(b,0,'attack');
    key('Digit3');equal(cut.state.inputSeq,1);
    key('BracketRight');
    equal(ui.trial.branchId,'outcrop');equal(ui.trialPage,1);
    match(badge.textContent,/^11\/20 · 待审核 · /);
    equal(ui.game.state.inputSeq,0);equal(ui.game.state.history.length,0);
    ok(cut.state.paused && get('drawer').hidden);
    badge.onclick();
    deepEqual(decisionsIn(b),wave04.slice(10));
    match(panelButton(b,'data-branch="outcrop"'),/aria-pressed="true"/);
    pick('wave03');
    ui.close();
    key('BracketLeft');
    equal(ui.trialGroup,'wave04');equal(ui.trialPage,0);
    equal(ui.trial.branchId,'keystone');
    match(badge.textContent,/^10\/20 · 待审核 · /);
    deepEqual(ui.game.config.slots,['attack','dash','metalform']);
    equal(badge.dataset.keys,'3 → 2 → 1');
    for(const hint of [get('pathHint').textContent,badge.title,badge['aria-label']]) match(hint,/3 → 2 → 1/);
    get('endTrial').onclick();
    equal(ui.trial,null);equal(ui.game,host);equal(host.config,config);
    deepEqual(host.tape(),tape);equal(b.storage.size,0);

    // Compact holes before paginating. Keep a real blocker at position ten
    // and skip it in both directions across the page break.
    const sparse=[...wave04.slice(1,10),'emberwake','glint'];
    A.revisions=sparse.toReversed().map(submit);
    A.revisions.find(r=>r.id==='emberwake').revises='missing';
    ui.open('skills');
    pick('wave04');
    match(body(),/>第四轮 · 11招</);
    checkPages(b,'wave04',sparse);
    page(b,0);
    match(panelButton(b,'data-branch="emberwake"'),/disabled/);
    click(b,'data-trial="keystone"');
    equal(badge.dataset.keys,'1 → 2 → 3');
    key('BracketRight');equal(ui.trial.branchId,'glint');
    match(badge.textContent,/^11\/11/);match(get('notice').textContent,/跳过 1 项/);
    key('BracketLeft');equal(ui.trial.branchId,'keystone');
    match(badge.textContent,/^9\/11/);
    ui.endTrial();
    A.revisions=[submit('glint',1),{...submit('budtrap',2),ready:0}];
    ui.refresh();
    pick('all');pick('wave04');
    checkPages(b,'wave04',['glint']);
    match(body(),/>第四轮 · 1招</);

    // An incomplete load offers only submitted IDs. An actual failed
    // submission still reports its problem and can be skipped.
    A.revisions=[older[0],submit('heelrift',1),{...submit('stormline',2),revises:'missing'},
      {...submit('emberstock',3),ready:0},submit('seedwake',4)];
    ui.open('skills');
    ok(!panelButton(b,groupButton('wave04')));
    ok(!panelButton(b,groupButton('contributions')));
    match(panelButton(b,groupButton('all')),/aria-pressed="true"/);
    pick('wave03');
    deepEqual(decisionsIn(b),['seedwake','stormline','heelrift']);
    match(panelButton(b,'data-branch="stormline"'),/disabled/);
    choose(b,'seedwake');
    arrow(b,1).onclick();
    equal(ui.trial.branchId,'heelrift');
    match(get('trialSwitch').textContent,/^3\/3/);
    ui.endTrial();
    ui.open('skills');
    pick('all');
    deepEqual(decisionsIn(b),A.trials.batch().items.map(r=>r.branchId));
    A.revisions=[older[0]];
    ui.refresh();
    doesNotMatch(body(),/data-review-group=|第四轮|第三轮|投稿改作|火系合招/);
  } finally {
    A.arts=arts;
    if(revisions===undefined)delete A.revisions;else A.revisions=revisions;
    if(reviewOrder===undefined)delete A.reviewOrder;else A.reviewOrder=reviewOrder;
  }
}
// The shared creative brief never inserts a trial, a tag on a move or an input.
{
  const b=browser(), {ui,get}=b, live=ui.game;
  ui.open('skills');
  const before=decisionsIn(b), config=live.config, tape=live.tape();
  equal((get('panelBody').innerHTML.match(/data-intent="board"/g)||[]).length,1);
  click(b,'data-intent="board"');
  equal(get('tuneTitle').textContent,'元素印象');
  const board=get('tuneBody').innerHTML;
  const ids=new Set(), claims=new Set();
  for (const row of b.window.Arena.intent) {
    ok(!ids.has(row.id)); ids.add(row.id);
    ok(row.lead&&row.feel.length&&board.includes('data-intent-id="'+row.id+'"'));
    for (const wish of row.wishes||[]) {
      ok(!claims.has(wish.id));claims.add(wish.id);
      ok(['open','claimed','reserved'].includes(wish.state));
      if(wish.state==='reserved'&&!row.paused)ok(board.includes('<b>'+wish.title+'</b><small>主创预留</small>'));
      equal(wish.state==='claimed',Boolean(wish.owner));
      if(!row.paused) ok(board.includes(wish.title));
    }
  }
  ok(ids.has('common')&&ids.has('state'));
  doesNotMatch(board,/data-(?:trial|branch|equip|route)=/);
  get('dismissTune').onclick();
  deepEqual(decisionsIn(b),before);
  equal(ui.game,live);equal(live.config,config);deepEqual(live.tape(),tape);
}
// Review the requested actions in order, including an imported single. The
// family disclosure and a changed slot never add another numbered action.
{
  draft.reviewOrder=order;
  const b=browser(), {ui,get,key}=b,live=ui.game;
  ui.configure({tier:5,slots:['jump','attack','dash']});
  key('Digit1'); live.step(16);
  const tape=live.tape(),profile=live.config,saved=[...b.storage];
  ui.open('skills');
  deepEqual(decisionsIn(b),order);
  match(get('panelBody').innerHTML,/待审核 · 10 项/);
  doesNotMatch(get('panelBody').innerHTML,/data-review-page=|data-related=/);
  click(b,'data-review-more="metalcut"');
  deepEqual(decisionsIn(b),order);
  click(b,'data-related="metal" data-branch="metalstrike"');
  equal(ui.trial.branchId,'metalstrike');
  equal(ui.setPlayerTier(5),true);
  match(get('trialSwitch').textContent,/^6\/10 · 关联/);
  get('trialSwitch').onclick();
  deepEqual(decisionsIn(b),order);
  click(b,'data-review-more="metalcut"');
  click(b,'data-trial="orb"');
  ok(arrow(b,-1).disabled);
  for(const [i,id] of order.entries()) {
    if(i) arrow(b,1).onclick();
    const g=ui.game;
    equal(ui.trial.branchId,id);
    equal(g.state.inputSeq,0);
    equal(get('trialSwitch').textContent,(i+1)+'/10 · 待审核 · '+ui.trial.title);
    if(id==='rising') {
      swap(b,0,'jump');
      get('trialSwitch').onclick();
      match(panelButton(b,'data-branch="rising"'),/第 2 项.*K4 · 3 → 2 → 1/);
      deepEqual(decisionsIn(b),order);
      ui.close();
    }
    for(const part of ui.trial.path) touch(b,g.config.slots.indexOf(part));
    equal(g.state.inputSeq,ui.trial.path.length);
    equal(g.state.history.at(-1).routeId,ui.trial.path.length===1?null:'skill.'+id);
    if(id==='briarbind') {
      arrow(b,-1).onclick();
      equal(ui.trial.branchId,'rising');
      deepEqual(ui.game.config.slots,['jump','orb','dash']);
      match(get('pathHint').textContent,/3 → 2 → 1/);
      arrow(b,1).onclick();
    }
  }
  ok(arrow(b,1).disabled);
  get('endTrial').onclick();
  equal(ui.game,live);
  equal(live.config,profile);
  deepEqual(live.tape(),tape);
  deepEqual([...b.storage],saved);
  deepEqual(choose(b,'rising').config.slots,['dash','orb','jump']);
  ui.endTrial();
  delete draft.reviewOrder;
}

// A listed blocker keeps its place. A fresh failure at the final street
// gate must leave the current session and cursor untouched.
{
  draft.reviewOrder=[...order,'missing-cut','thunder','thunderfall'];
  const b=browser(), {ui,get}=b,api=b.window.Arena,create=api.createTrial;
  ui.open('skills');
  page(b,1);
  deepEqual(decisionsIn(b),draft.reviewOrder.slice(10));
  match(panelButton(b,'data-branch="missing-cut"'),/第 11 项[\s\S]*disabled/);
  match(get('panelBody').innerHTML,/找不到待审核的招式/);
  doesNotMatch(panelButton(b,'data-branch="thunder"'),/disabled/);
  const g=choose(b,'windstep');
  swap(b,0,'attack');
  b.key('Digit3'); g.step(20);
  const clock=g.state.clock;
  let discarded;
  api.createTrial=(...args)=>{
    const result=create(...args);
    discarded=result.game;
    discarded.gate=()=>({ok:false,reasons:['试招条件已改变']});
    return result;
  };
  arrow(b,1).onclick();
  match(get('notice').textContent,/试招条件已改变/);
  ok(discarded.state.paused);
  equal(ui.game,g);
  equal(g.state.clock,clock);
  deepEqual(g.config.slots,['attack','windstepbase','jump']);
  match(get('trialSwitch').textContent,/^10\/13/);
  api.createTrial=create;
  arrow(b,1).onclick();
  equal(ui.trial.branchId,'thunder');
  match(get('trialSwitch').textContent,/^12\/13/);
  match(get('notice').textContent,/跳过 1 项/);
  get('trialSwitch').onclick();
  deepEqual(decisionsIn(b),draft.reviewOrder.slice(10));
  ui.close();
  arrow(b,-1).onclick();
  equal(ui.trial.branchId,'windstep');
  deepEqual(ui.game.config.slots,g.config.slots);
  ui.endTrial();
  delete draft.reviewOrder;
}

// Two private submissions share the same blade. Drive each through its
// draft ID and probe live draw calls while the engine uses the stable IDs.
{
  const previous=A.revisions, priorOrder=A.reviewOrder,marks=[];
  const ctx=new Proxy({globalAlpha:1,fillRect(x,y,w,h){if(y===176 && w===8 && h===9) marks.push(x);}},
    {get:(obj,key)=>obj[key] ?? (()=>ctx)});
  const canvas={width:800,height:450,getContext:()=>ctx,ownerDocument:{createElement:()=>({getContext:()=>ctx})}};
  try {
    A.revisions=['metalcut','metalform'].map((revises,i)=>({
      id:revises+'-test',revises,ready:i+1,
      change:()=>({drawLive(c){c.fillRect(113+i,176,8,9);}})
    }));
    A.reviewOrder=A.revisions.map(r=>r.id);
    const b=controls(), {ui,get,key}=b, live=ui.game;
    ui.configure({tier:4,slots:['metalform','dash','attack']});
    ui.open('skills');
    click(b,'data-review-more="metalcut-test"');
    match(get('panelBody').innerHTML,/修订 metalcut-test · 凝刃 → 位移 → 攻击/);
    deepEqual(decisionsIn(b),A.reviewOrder);
    const cut=choose(b,'metalcut-test');
    equal(ui.trial.targetId,'metalcut');
    swap(b,0,'attack');
    key('Digit3'); cut.step(41); A.draw(canvas,cut);
    deepEqual(marks,[]);
    cut.step(20); b.draw();
    equal(get('pathHint').textContent,'持刀 · 2 → 1 · 再按 3 碎刃');
    key('Digit2'); waitForCue(b,0,false); touch(b,0); cut.step(9);
    equal(cut.state.history.at(-1).routeId,'skill.metalcut');
    A.draw(canvas,cut);
    deepEqual([...new Set(marks)],[113]);
    marks.length=0;
    arrow(b,1).onclick();
    equal(ui.trial.targetId,'metalform');
    key('Digit1'); ui.game.step(41); A.draw(canvas,ui.game);
    deepEqual([...new Set(marks)],[114]);
    marks.length=0;
    ui.endTrial();
    equal(ui.game,live);
    key('Digit1'); live.step(41); A.draw(canvas,live);
    live.step(20); key('Digit2'); waitForCue(b,2,false); key('Digit3'); live.step(9);
    equal(live.state.history.at(-1).routeId,'skill.metalcut');
    A.draw(canvas,live);
    deepEqual(marks,[]);
  } finally {
    if(previous===undefined) delete A.revisions; else A.revisions=previous;
    if(priorOrder===undefined) delete A.reviewOrder; else A.reviewOrder=priorOrder;
  }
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

// Time in a revision street cannot shorten a previously drawn live blade.
{
  const b=browser(), {ui,get,draw}=b, live=ui.game;
  ui.configure({tier:4,slots:['attack','metalform','dash']});
  b.key('Digit2'); live.step(61); draw();
  const {saber,tick}=live.state, saved=live.tape();
  const caption=()=>get('playerTiers').querySelector(':scope > span').textContent;
  const timer=caption(), hint=get('pathHint').textContent;
  ok(saber);
  match(hint,/再按 2 碎刃/);
  const revision=choose(b,'tide');
  b.key('Digit1'); revision.step(180); draw();
  equal(caption(),'阶位');
  ui.endTrial();
  equal(ui.game,live);
  equal(live.state.tick,tick);
  equal(live.state.saber,saber);
  equal(caption(),timer);
  equal(get('pathHint').textContent,hint);
  deepEqual(live.tape(),saved);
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
  const handlers=draft.trialDelivery;
  try {
    draft.trialDelivery={...handlers,advance:undefined};
    reveal(b,'strata');
    const panel=get('panelBody').innerHTML;
    match(panel,/data-branch="strata"[^>]+disabled/);
    match(panel,/缺少街区判定处理器 strata/);
    equal(ui.beginTrial('strata'),false);
    match(get('notice').textContent,/缺少街区判定处理器/);
    equal(ui.game,working);
    ok(!working.state.paused);
    equal(ui.beginTrial('metal','cinderdash'),false);
    equal(ui.game,working);
  } finally {draft.trialDelivery=handlers;}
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
  equal(b.get('pathHint').textContent,label+' · 再按 1 碎刃');
  b.ui.endTrial();
}

// A state branch equips the complete trial. At rest show just the live
// continuation, including a player rebind. Expiry restores the full path.
{
  const b=browser(),{ui,get}=b;
  const host=get('panelBody');
  function fold(id) {
    reveal(b,id);
    click(b,'data-review-more="'+id+'"');
    return host.innerHTML.match(/<details class="sk-state" data-fold="pending-state-[^"]+"[^>]*>([\s\S]*?)<\/details>/)?.[1];
  }
  const blade=fold('metal'),fire=fold('cinder');
  ok(blade && fire);
  equal((blade.match(/>保留</g)||[]).length,3);
  match(blade,/最长 10 秒/);
  match(blade,/再按凝刃键可碎刃/);
  doesNotMatch(blade,/持续持有/);
  equal((fire.match(/>消耗</g)||[]).length,1);
  match(fire,/最长 6 秒/);
  match(fire,/data-related="cinder" data-branch="cinder"[\s\S]*?跳跃 → 攻击[\s\S]*?焰凰掠地[\s\S]*?>消耗</);
  click(b,'data-related="cinder" data-branch="cinder"');
  const g=ui.game;
  equal(g.config.tier,4);
  swap(b,0,'attack');
  b.key('Digit3');g.step(80);b.draw();
  match(get('playerTiers').querySelector(':scope > span').textContent,/附身 [\d.]+ 秒/);
  equal(get('pathHint').textContent,'附身 · 2 → 1');
  g.step(g.state.coat.until-g.state.tick);b.draw();
  match(get('pathHint').textContent,/焰凰掠地 · 3 → 2 → 1$/);
  ui.endTrial();
  const m=choose(b,'metal');
  equal(m.config.tier,3);
  b.key('Digit1');m.step(80);b.draw();
  equal(get('pathHint').textContent,'持刀 · 2 → 3 · 再按 1 碎刃');
  b.key('Digit2');waitForCue(b,2,false);b.key('Digit3');
  m.step(160);b.draw();
  equal(get('pathHint').textContent,'持刀 · 2 → 3 · 再按 1 碎刃');
  ok(m.state.saber);
  ui.endTrial();
}

// The ordinary tier buttons become a local selector during saber trials.
// Rebuild only the trial and keep its manual bindings, placements and focus.
for (const branch of ['metal','metalform','metalstrike','metalcut']) {
  const b=browser(),{ui,get,key,draw}=b, host=ui.game;
  ui.configure({tier:2,slots:['jump','attack','dash']});
  const original=host.config, saved=[...b.storage];
  const first=choose(b,'metal',branch), min=branch==='metalcut'?4:3;
  const row=get('playerTiers'), buttons=[...row.querySelectorAll('button')];
  const visible=()=>buttons.filter(el=>!el.hidden && !el.disabled).map(el=>el.textContent);
  const caption=()=>row.querySelector(':scope > span').textContent;
  equal(first.config.tier,min);
  deepEqual(visible(),min===4?['K4','K5']:['K3','K4','K5']);
  equal(ui.setPlayerTier(min-1),false);
  equal(ui.setPlayerTier(6),false);
  equal(ui.game,first);
  first.remove(first.state.targets[0].id);
  const count=first.state.targets.length;
  ui.toggleFocus();
  key('Digit1');first.step(61);draw();
  equal(first.state.saber.tier,min);
  swap(b,0,first.config.slots[2]);
  const slots=first.config.slots;
  equal(slots[2],'metalform');
  match(get('pathHint').textContent,/再按 3 碎刃$/);
  doesNotMatch(get('notice').textContent,/请按 3/);
  if (branch==='metalcut') {
    const handlers=draft.trialDelivery, held=first.state.saber;
    try {
      draft.trialDelivery={...handlers,advance:undefined};
      equal(ui.setPlayerTier(5),false);
      equal(ui.game,first);
      equal(first.state.saber,held);
      equal(first.config.tier,4);
    } finally {draft.trialDelivery=handlers;}
  }
  ui.setTools({paused:true});
  for(const tier of (min===4?[5,4]:[4,5,3])) {
    const before=ui.game;
    buttons[tier].onclick();
    const game=ui.game, s=game.state;
    ok(game!==before && before.state.paused);
    equal(ui.trial.branchId,branch);
    equal(ui.trial.tier,min);
    equal(game.config.tier,tier);
    equal(game.config.focus,false);
    deepEqual(game.config.slots,slots);
    ok(ui.paused);
    equal(s.targets.length,count);
    equal(s.inputSeq,0);
    ok(!s.saber && !s.saberBreak && !s.practiceCast && !s.sequence);
    equal(caption(),'试招阶位');
    key('Space');
    touch(b,2);game.step(41);draw();
    equal(s.sequence.metalTier,tier);
    equal(s.saber.tier,tier);
    equal(s.saber.until-s.saber.since,1200);
    equal(caption(),'持刀 10.0 秒');
    game.step(20);draw();
    equal(caption(),'持刀 9.9 秒');
    match(get('pathHint').textContent,/再按 3 碎刃$/);
    key('Space');
    b.wait(125);draw();
    equal(caption(),'持刀 9.9 秒');
    buttons[tier].onclick();
    equal(ui.game,game);
    equal(ui.reloadConfig,original);
  }
  ui.endTrial();
  equal(ui.game,host);
  equal(host.config,original);
  deepEqual([...b.storage],saved);
  deepEqual(visible(),['K0','K1','K2','K3','K4','K5']);
  equal(caption(),'阶位');
}

// The state timer shares world ticks with combat, including a slowed final
// cue. A manual stab owns its break at local 28. A timeout needs no input.
{
  const b=browser(),{ui,get,key,draw}=b, game=choose(b,'metal','metalcut');
  const caption=()=>get('playerTiers').querySelector(':scope > span').textContent;
  key('Digit1');key('Digit2');waitForCue(b,2,true);
  game.step(game.offer().left-1);b.expectCue(2,true);
  const s=game.state;
  ok(s.clock>s.tick);
  equal(caption(),'持刀 '+(Math.ceil((s.saber.until-s.tick)/12)/10).toFixed(1)+' 秒');
  key('KeyR');
  swap(b,0,'attack');
  key('Digit3');game.step(61);draw();
  equal(get('pathHint').textContent,'持刀 · 2 → 1 · 再按 3 碎刃');
  touch(b,2);
  equal(game.offer(),null);
  equal(get('pathHint').textContent,'碎刃 · 3');
  game.step(28);draw();
  ok(game.state.sequence.dismiss && game.state.saber);
  game.step();draw();
  ok(game.state.saberBreak.manual && !game.state.saber);
  equal(caption(),'试招阶位');
  game.step(10);draw();
  equal(get('pathHint').textContent,'横冲长斩 · 3 → 2 → 1');
  get('playerTiers').querySelectorAll('button')[5].onclick();
  const clean=ui.game;
  ok(!clean.state.saberBreak && !clean.state.saber);
  key('Digit3');clean.step(61);
  clean.step(clean.state.saber.until-clean.state.tick-1);draw();
  equal(caption(),'持刀 0.1 秒');
  clean.step();draw();
  equal(caption(),'试招阶位');
  equal(clean.state.saberBreak.manual,false);
  equal(get('pathHint').textContent,'横冲长斩 · 3 → 2 → 1');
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
for(const [api,groups,open] of [[draft,families,browser],[A,A.trials.list(),controls]])for(const group of groups){
  equal(group.branches[0].id,group.id);
  for (const row of group.branches) {
    deepEqual([...row.errors],[],row.id+' · '+row.errors.join(' / '));
    for (const reversed of [false,true]) {
      const b=open(), {ui,get,key}=b, original=ui.game;
      const game=choose(b,group.id,row.id);
      const s=game.state;
      equal(game.config.trialId,group.id);
      equal(game.library,ui.trial.library);
      equal(game.library,A.libraryFor(game.config));
      deepEqual(game.config.slots.slice(0,row.path.length),[...row.path]);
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
      equal(s.history.at(-1).routeId,row.path.length===1 ? null : 'skill.'+(row.targetId||row.id),row.id);
      ok(get('pathHint').textContent.includes(keys),row.id);
      equal(game.offer()?.rate<1,false);
      game.step(2);
      ok(s.tick>0);
      ui.endTrial();
      equal(ui.game,original);
      equal(original.state.inputSeq,0);
      equal(A.skillLibrary,approved);
      equal(A.artLibrary,decisions);
      if (!group.revision) ok(!api.skillLibrary.combo(row.id) && !api.skillLibrary.ability(row.id));
      equal(b.storage.size,0);
      casts++;
    }
  }
}
// Keep the empty drawer covered even while contributors have live work.
{
  const b=controls(),empty=loadFixture();
  b.window.Arena.trials=empty.trials;
  b.ui.open('skills');
  deepEqual(decisionsIn(b),[]);
  match(b.get('panelBody').innerHTML,/data-trial-empty[^>]*>待审核 · 暂无新招/);
  doesNotMatch(b.get('panelBody').innerHTML,/data-review-group=/);
}
// Exercise every live page, including a partially filled last page.
{
  const b=controls(), queue=A.trials.batch();
  b.ui.open('skills');
  const shown=[];
  for(let i=0;i<queue.pages;i++){
    page(b,i);
    const current=decisionsIn(b);
    deepEqual(current,A.trials.batch({page:i}).items.map(row=>row.branchId));
    shown.push(...current);
  }
  equal(shown.length,queue.total);equal(new Set(shown).size,queue.total);
  // A partially delivered wave keeps the previous ten numbers and the
  // relative order of every new study included in the page.
  const installed=wave04.filter(id=>html.includes('src="samples/'+id+'.js"') && A.arts[id]?.ready!==0);
  if (!queue.total) match(b.get('panelBody').innerHTML,/data-trial-empty[^>]*>待审核 · 暂无新招/);
  else deepEqual(shown.slice(0,priorTen.length+installed.length),[...priorTen,...installed]);
  for (const row of decisions) if(!row.pendingRevision) {
    ok(!shown.includes(row.id));
    ok(!A.trials.prepare(row.id).ok);
  }
  for(const [group,ids] of [['wave04',wave04],['wave03',wave],['contributions',pair],['fire',fireDrafts]]) {
    const members=ids.filter(id=>shown.includes(id));
    equal(Boolean(panelButton(b,groupButton(group))),members.length>0);
    if(!members.length)continue;
    click(b,groupButton(group));
    checkPages(b,group,members);
    doesNotMatch(b.get('panelBody').innerHTML,/找不到待审核/);
    if(group==='wave04' && members.length>10) {
      const original=b.ui.game;
      page(b,0);
      click(b,'data-trial="'+members[9]+'"');
      b.key('BracketRight');equal(b.ui.trial.branchId,members[10]);equal(b.ui.trialPage,1);
      b.key('BracketLeft');equal(b.ui.trial.branchId,members[9]);equal(b.ui.trialPage,0);
      b.ui.endTrial();equal(b.ui.game,original);
    }
  }
}
console.log('Arena trial UI passed grouped navigation,',families.length,'fixture families,',casts,'manual casts, isolated restoration and',A.trials.batch().total,'live pending decisions.');
