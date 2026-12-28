// node Arena/admission-parity-test.cjs — replay the reviewed street inputs
// on ordinary learned slots. Each earlier registry lives in a separate VM.
'use strict';
const assert=require('node:assert/strict');
const {loadLive,loadFixture}=require('./fixture-catalog.cjs');

// Forward distance, then [world tick, group] for the first offered inputs.
// These are real target contacts, independent of the study's pose cues.
const marks={
  // From 65 the new opener connects and the whip catches the recoiling
  // dummy one tick earlier. Both trial and ordinary delivery must agree.
  reed:[60,[45,1]],wake:[61,[37,1]],thorn:[65,[34,1]],pulse:[112,[113,1]],
  kiln:[64,[29,undefined]],fault:[35,[25,2]],crag:[122,[71,1],[101,2],[168,3]],
  stormorb:[85,[80,1]]
};
// Captured from the 20-decision Linjiang.html, SHA256
// 3203245af017e01892ae27088538784c84457d8069e6b1c7f53816f1c2a2be42.
// Presses use the input clock. The first detached frame and damage use
// world ticks, so a hit stop in Vault's dash delays the second press.
const reviewed={
  lance:{tier:2,slots:['lance','attack','dash'],presses:[0],detached:43,
    mark:[100,[37,undefined]]},
  vault:{tier:3,slots:['dash','attack','jump'],presses:[0,23,32],detached:173,
    mark:[110,[46,1],[65,2],[85,3],[106,4],[127,5],[140,6],[165,7]]},
  edgecall:{tier:3,slots:['edgecall','attack','dash'],presses:[0],detached:102,
    mark:[180,[38,1],[44,2],[50,3],[62,4],[65,5],[75,6],[83,7],[88,8],[97,9]]},
  geyser:{tier:3,slots:['geyser','attack','dash'],presses:[0],detached:28,
    mark:[92,[43,1],[75,2]]},
  breaker:{tier:3,slots:['dash','tidecall','attack'],presses:[0,20],detached:45,
    mark:[198,[49,1]]}
};
// Decision 26. Frozen 96124cfd… handout with one contact per 24 world ticks.
const jet={tier:3,slots:['jump','kiln','dash'],presses:[0,13,32],detached:259,
  mark:[82,[44,1],[68,2],[92,3],[116,4],[140,5],[164,6],[188,7],[212,8]]};
const key=row=>row.path?'skill.'+row.id:row.id;
const snapshot=g=>JSON.stringify([g.state,g.config,g.tape()]);
const same=(a,b,label)=>assert.equal(JSON.stringify(a),JSON.stringify(b),label);

// Compare the actual selected effect layers, including styles and detached
// anchors. No pixels, browser, private recordings or standalone build needed.
function paint(A,s,frame){
  const ops=[],stack=[],c=new Proxy({globalAlpha:1},{
    get(o,k){
      if(k in o)return o[k];
      return (...args)=>{
        for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),k);
        ops.push([k,...args]);
        if(k==='save')stack.push(o.globalAlpha);
        if(k==='restore'){assert(stack.length);o.globalAlpha=stack.pop();}
        if(k==='createLinearGradient'||k==='createRadialGradient')
          return {addColorStop(...stop){ops.push(['stop',...stop]);}};
      };
    },
    set(o,k,v){ops.push([k,v]);o[k]=v;return true;}
  });
  const p=A.projected(frame.player),q=frame.sequence;
  const local=frame===s?s:{player:p,sequence:q,action:frame.action??null,targets:s.targets,map:s.map,tick:q.worldTick};
  const actors=[s.player,...s.targets].map(A.projected);
  for(const front of [false,true])A.direction.studyPass(c,p,local,front,actors);
  assert.equal(stack.length,0);
  return ops;
}

function replay(A,game,legacyId){
  const tape=JSON.parse(JSON.stringify(game.tape())),copy=A.create();
  assert(!tape.commands.some(cmd=>cmd.type==='practice'));
  // Tide's original three slots now also unlock Breaker. The old tape
  // cannot sign that route and must request its earlier catalog explicitly.
  if(legacyId==='tide'){
    assert.throws(()=>copy.replay(tape),/回放数据无效/);
    const migrated=A.migratePreAdmissionTape(tape);
    assert.equal(migrated.admission,'linjiang-20/1');
    copy.replay(migrated);
    assert(!copy.gate('skill.breaker').ok);
  }else copy.replay(tape);
  copy.step(tape.duration);
  same(copy.state,game.state,'replayed street '+game.config.slots);
  if(!legacyId){
    same(copy.config,game.config,'replayed slots');
    same(copy.tape(),tape,'replayed commands');
  }
}

function compare(A,prior,drafts=loadFixture(rows=>rows.splice(20)),preJet=loadFixture(rows=>rows.splice(25))){
  const book=A.skillLibrary,ids=Object.keys(marks);
  assert.deepEqual([...book.errors,...prior.skillLibrary.errors,...drafts.skillLibrary.errors],[]);
  assert.deepEqual(Array.from(A.artLibrary.slice(11,19),row=>row.id),ids);
  assert.equal(prior.artLibrary.length,11);
  same(A.artLibrary.slice(0,11),prior.artLibrary,'earlier decisions');
  assert.equal(drafts.artLibrary.length,20);
  same(A.artLibrary.slice(0,20),drafts.artLibrary,'decisions through rootrun');
  assert.deepEqual(Array.from(A.artLibrary.slice(20,25),row=>row.id),Object.keys(reviewed));
  for(const kit of prior.practice.list)
    assert.equal(A.practice.signature(A.practice.find(kit.id)),prior.practice.signature(kit));
  const original=[...prior.skillLibrary.abilities,...prior.skillLibrary.combos];
  assert.equal(original.length,27);
  for(const row of original){
    assert.equal(A.practice.skillSignature(key(row)),prior.practice.skillSignature(key(row)),row.id);
    const path=row.path||[row.id],slots=[...path,null,null].slice(0,3);
    const old=prior.create({config:{tier:5,mode:'free',guided:true,slots}});
    for(let i=0;i<path.length;i++)assert(old.press(i),row.id);
    old.step(prior.sequence.studyFor(row.studyId).end+70);
    replay(A,old,row.id);
  }

  let cases=0,ticks=0;
  function exercise(referenceArena,id,mark,plan,scenario,count=plan.path.length){
    const label=id+' '+scenario+' '+count,complete=count===plan.path.length;
    const frozen=id==='updraft'?jet:reviewed[id];
    const whiff=scenario==='miss',late=scenario==='late';
    const config={guided:true,mode:'free',focus:!whiff&&scenario!=='unfocused',tier:plan.tier,slots:[...plan.slots],
      weights:{rush:100,slide:0,punch:100,kick:0,sweep:0}};
    const options={mapId:'open-lane',seed:17,config};
    const host=referenceArena.create(options),before=snapshot(host),session=referenceArena.createTrial(host,plan);
    const g=A.create(options),old=session.game,s=g.state,r=old.state;
    const pair=[old,g],study=A.arts[id].study;
    assert.equal(r.trialId,id);
    assert.equal(g.library,book);
    assert(!s.trialId&&!g.config.trialId&&!s.practiceId);
    assert(g.gate(plan.path.length>1?'skill.'+id:id).ok,label);
    function remap(){
      for(const game of pair){
        const [a,b,c]=game.config.slots;
        game.configure({slots:[c,a,b]});
      }
    }
    if(whiff)remap();
    for(const game of pair){
      for(const target of [...game.state.targets])assert(game.remove(target.id));
      const {x,y}=game.state.player;
      assert(game.place(x+(whiff?100:mark[0]),y));
      if(whiff||id!=='updraft')game.move(whiff?-1:1,0);
    }
    // Trial ownership changes on admission. Check it explicitly, then compare
    // every other field, including hit ledgers, hit stop and tail clocks.
    const state=world=>JSON.stringify(world,(k,v)=>k==='trial'||k==='trialId'?undefined:v);
    let next=0,sawFocus=false,turned=false,tail=false,draws=0,active=false,releaseY,crest=0;
    for(let n=0;n<700;n++){
      const offer=old.offer();
      same(g.offer(),offer,label+' prompt '+n);
      if(offer?.rate<1){
        assert(config.focus&&plan.path.length===3&&next===2,label+' premature focus');
        sawFocus=true;
      }
      if(late&&n===7){
        remap();
        for(const game of pair)game.move(0,1);
      }
      while(next<count){
        const action=plan.path[next],slot=g.config.slots.indexOf(action);
        if(next&&!whiff&&(!old.offer()?.keys.includes(slot)||late&&old.offer().left!==1))break;
        for(const game of pair)assert(game.press(slot),label+' rejected '+action);
        if(!next&&['attack','jump','dash'].includes(action)){
          assert.equal(s.queue[0]?.abilityId,action,label+' native opener');
          assert(!s.practiceCast);
        }
        if(next===1&&id==='crag')assert.equal(s.practiceCast.prefix.outcomeId,'sweep');
        if(next===1&&id==='vault')assert.equal(s.practiceCast.prefix.outcomeId,'punch');
        next++;
      }
      if(whiff&&n===1)for(const game of pair)game.move(0,0);
      const previousHits=s.hits;
      for(const game of pair)game.step();
      ticks++;
      assert.equal(state(s),state(r),label+' street clock '+n);
      crest=Math.max(crest,s.player.z);
      if(releaseY!==undefined){
        assert(s.player.y>releaseY&&!s.practiceCast,label+' first free step');
        releaseY=undefined;
      }
      const body=s.sequence||s.idleReturn,reference=r.sequence||r.idleReturn;
      if(body){
        same(A.performance.frame(s.player,body),referenceArena.performance.frame(r.player,reference),label+' pose '+n);
        if(body.id==='thunderseed')assert(body.trial&&reference.trial,label+' revised opener');
        if(body.id===id&&Math.abs(body.dy)>.5)turned=true;
      }
      const frame=s.sequence?s:s.tails?.[0],source=r.sequence?r:r.tails?.[0],q=frame?.sequence;
      if(q?.id===id){
        assert.equal(q.trial,false,label+' track');
        assert.equal(source.sequence.trial,true,label+' review track');
        if(!q.detached)active=true;
        if(s.hits!==previousHits||q.t===study.contact||q.t===study.peak||q.detached&&!tail){
          const ops=paint(A,s,frame);
          same(ops,paint(referenceArena,r,source),label+' effects '+q.t);
          if(scenario==='hit'&&s.hits!==previousHits&&['geyser','breaker'].includes(id))
            assert(q.detached&&tail&&!s.practiceCast,label+' impact after handback');
          draws+=ops.length;
        }
        if(q.detached&&!tail){
          tail=true;
          if(scenario==='hit'){
            if(frozen)assert.equal(s.tick,frozen.detached,label+' release');
            releaseY=s.player.y;
            for(const game of pair)game.move(0,1);
          }
        }
      }
      if(!s.practiceCast&&!s.queue.length&&!s.action&&!s.tails&&!s.idleReturn&&!s.stop)break;
      assert(n<699,label+' recovery timeout');
    }
    assert.equal(next,count,label+' inputs');
    assert.equal(s.player.z,0,label+' grounded');
    const routes=s.events.filter(e=>e.type==='route'&&e.routeId==='skill.'+id);
    assert.equal(routes.length,Number(complete&&count>1),label+' route');
    const contacts=Array.from(s.events.filter(e=>e.type==='resolved_damage_or_control'&&e.outcomeId===id),
      e=>[e.tick,e.group]);
    if(scenario==='hit'){
      assert.deepEqual(contacts,mark.slice(1),label+' damage');
      if(frozen){
        const {tier,slots,presses}=frozen;
        assert.deepEqual([g.config.tier,...g.config.slots],[tier,...slots],label+' original layout');
        const commands=Array.from(g.tape().commands.filter(c=>c.type==='press'),c=>[c.at,c.slot]);
        assert.deepEqual(commands,presses.map((at,slot)=>[at,slot]),label+' original inputs');
      }
    }
    if(id==='updraft'){
      if(complete)assert(crest>62.1,label+' must rise above the earlier crest');
      if(count===2){
        const burst=Array.from(s.events.filter(e=>e.type==='resolved_damage_or_control'),
          e=>[e.tick,e.outcomeId,e.group]);
        assert.deepEqual(burst,[[44,'kiln',1]],label+' single burst without dash');
      }
    }
    if(whiff||!complete)assert.deepEqual(contacts,[],label+' unearned hit');
    if(whiff)assert(s.events.some(e=>e.type==='miss'&&e.outcomeId===id),label+' miss');
    if(complete)assert(active&&tail&&draws>0,label+' poses and effects');
    if(config.focus&&plan.path.length===3&&count>=2)assert(sawFocus,label+' final decision');
    if(late&&id==='pulse')assert(turned,label+' surge steering');
    replay(A,g);
    session.dispose();
    assert.equal(snapshot(host),before,label+' restored host');
    cases++;
  }

  function check(referenceArena,id,mark){
    const plan=referenceArena.trials.prepare(id);
    assert(plan.ok,id+' '+plan.errors.join(' / '));
    const row=book.ability(id)||book.combo(id);
    assert(row&&!row.trial&&row.delivery==='strike'&&!A.practice.find(id),id);
    assert.deepEqual([...(row.path||[id])],[...plan.path],id);
    assert.equal(row.tier,plan.tier);
    assert(!A.trials.prepare(id).ok,id+' still pending');
    if(row.path){
      const game=A.create({config:{guided:true,mode:'free',tier:row.tier,slots:[...plan.slots]}});
      for(const action of [...row.path].reverse())game.press(game.config.slots.indexOf(action));
      game.step(300);
      assert(!game.state.events.some(e=>e.routeId===key(row)),id+' reversed inputs');
      replay(A,game);
    }
    for(const scenario of ['hit','miss','late'])exercise(referenceArena,id,mark,plan,scenario);
    if(plan.path.length===3)exercise(referenceArena,id,mark,plan,'unfocused');
    for(let i=1;i<plan.path.length;i++)exercise(referenceArena,id,mark,plan,'drop',i);
  }
  for(const id of ids)check(prior,id,marks[id]);
  // The two private trials never shared a library. In ordinary play both
  // follow-ups can be equipped at once and the second key decides the route.
  for(const [slot,id] of [[1,'thorn'],[2,'wake']]){
    const g=A.create({config:{mode:'free',guided:true,tier:2,slots:['attack','briarbind','tidecall']}});
    assert(g.press(0));
    for(let n=0;n<60&&!g.offer();n++)g.step();
    assert.deepEqual([...g.offer().keys].sort(),[1,2]);
    assert(g.press(slot));
    g.step(180);
    assert.deepEqual(Array.from(g.state.events.filter(e=>e.type==='route'),e=>e.routeId),['skill.'+id]);
    replay(A,g);
  }
  assert.deepEqual([...book.combo('pulse').path],['thunderseed','dash','stormorb']);
  assert.equal(A.arts.pulse.plan.trialBases,undefined);
  assert.deepEqual([...book.combo('rootrun').path],['dash','reed']);
  assert.equal(A.artLibrary[19].id,'rootrun');
  assert(!A.trials.prepare('rootrun').ok);
  for(const [id,{mark}] of Object.entries(reviewed))check(drafts,id,mark);
  const breaker=drafts.trials.prepare('breaker');
  assert.equal(breaker.library.ability('tidecall'),drafts.skillLibrary.ability('tidecall'));
  assert.deepEqual([...book.combo('breaker').path],['dash','tidecall']);
  assert.equal(A.arts.breaker.plan.trialBases,undefined);

  assert.equal(preJet.artLibrary.length,25);
  same(A.artLibrary.slice(0,25),preJet.artLibrary,'decisions through breaker');
  assert.equal(A.artLibrary[25].id,'updraft');
  const pending=preJet.trials.prepare('updraft');
  assert(pending.ok && !preJet.skillLibrary.combo('updraft'),'updraft prior trial');
  assert.equal(pending.library.ability('kiln'),preJet.skillLibrary.ability('kiln'));
  assert.deepEqual([...book.combo('updraft').path],['jump','kiln','dash']);
  assert.equal(A.arts.updraft.plan.trialBases,undefined);
  assert.equal(A.arts.updraft.study.hover.pulseEvery,24);
  check(preJet,'updraft',jet.mark);
  console.log('Arena admission parity passed',cases,'paired casts,',ticks,'street ticks,',original.length,'prior tapes.');
}

if(require.main===module){
  const prior=loadFixture(rows=>rows.splice(11),null,A=>{A.arts.pulse.plan.trialBases=['stormorb'];});
  compare(loadLive(),prior);
}
module.exports=compare;
