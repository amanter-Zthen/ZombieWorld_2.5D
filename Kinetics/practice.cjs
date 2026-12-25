/* Practice options in Kinetics: focus, input windows, combos and cooldowns.
   Simulation only. Run through check.cjs or directly with Node 24. */
'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
for(const name of ['../Lab/stage','../Lab/core','../Lab/layout','./registry','./catalog',
  './city-port','./engine','./tape'])require(name+'.js');
const K=BodyKit,S=BodySim,T=BodyTape;
const kit=K.normalize(K.defaults()),fire=K.equip(kit,3,'fire');
const combos=[['132','rising',kit],['312','falling',kit],['231','flying',kit],['123','vortex',fire],['213','wings',fire]];
const standard={focus:false,focusPercent:15,combos:true,cooldown:true,physicalWindow:72};
// No fixtures and one distant dummy, so no contact pause can shift a measurement.
const lane=(()=>{
  const map=CityLayout.original();map.props=[];map.target={x:150,y:90,r:10};
  return CityLayout.pack(map,{...CitySim.defaults(),formation:false},true);
})();
const game=(cfg,practice,layout=null)=>S.create({kit:cfg,practice,layout});
const press=(g,s)=>S.step(g,{edges:[...s].map(n=>({slot:+n}))});
const wait=(g,n)=>{for(let i=0;i<n;i++)S.step(g)};
const offer=g=>S.offers(g)[0];
function open(g,slots,gap=12){press(g,slots[0]);wait(g,gap-1);press(g,slots[1]);return g}
let passed=0;
function test(label,fn){try{fn();passed++}catch(e){console.error('FAILED:',label);throw e}}

test('Defaults, partial overrides and a private snapshot',()=>{
  for(const none of [undefined,null,{}])assert.deepEqual(game(kit,none).practice,standard);
  const mine={focus:true,physicalWindow:120},g=game(kit,mine);
  mine.focus=false;
  assert.deepEqual(g.practice,{...standard,focus:true,physicalWindow:120});
  assert(Object.isFrozen(g.practice));assert.equal(g.rate,1);
  for(const n of [10,50])assert.equal(game(kit,{focusPercent:n}).practice.focusPercent,n);
  for(const n of [24,120])assert.equal(game(kit,{physicalWindow:n}).practice.physicalWindow,n);
});
test('Invalid options are rejected by the engine and the recorder',()=>{
  const bad=[{focus:1},{combos:'true'},{cooldown:null},{focus:undefined},{focusPercent:9},{focusPercent:51},{focusPercent:15.5},
    {focusPercent:'15'},{focusPercent:NaN},{physicalWindow:23},{physicalWindow:121},{physicalWindow:72.5},{speed:1},[],'focus',5,true];
  for(const practice of bad){
    assert.throws(()=>game(kit,practice),RangeError);
    assert.throws(()=>T.session(kit,1,null,null,practice),RangeError);
  }
});

// Both fixtures below were captured from Kinetics/engine.js B607B612BE487518, before these options existed.
const oldTape=JSON.parse(`{"schema":"body-run/1","revision":"street-01","seed":20261224,"hz":120,"kit":{"schema":"body-kit/1","slots":["dash","attack","jump"],"groups":{"dash":{"mode":"weighted","weights":{"rush":55,"slide":45}},"attack":{"mode":"weighted","weights":{"punch":40,"kick":35,"sweep":25}},"jump":{"mode":"weighted","weights":{"jump":100}},"fire":{"mode":"weighted","weights":{"spray":100}}}},"layout":null,"pack":null,"steps":900,"commands":[[0,0,0,[[1,0,0]],null],[12,0,0,[[3,0,0]],null],[30,0,0,[[2,0,0]],null],[200,0,0,[[1,0,0]],null],[212,0,0,[[3,0,0]],null],[300,0,0,[[2,0,0]],null],[330,-1,0,[],null],[360,0,0,[],null],[420,0,0,[],{"schema":"body-kit/1","slots":["dash","attack","fire"],"groups":{"dash":{"mode":"weighted","weights":{"rush":55,"slide":45}},"attack":{"mode":"weighted","weights":{"punch":40,"kick":35,"sweep":25}},"jump":{"mode":"weighted","weights":{"jump":100}},"fire":{"mode":"weighted","weights":{"spray":100}}}}],[421,0,0,[[1,0,0]],null],[433,0,0,[[2,0,0]],null],[520,0,0,[[3,0,0]],null],[700,0,0,[[2,0,0]],null],[712,0,0,[[1,0,0]],null],[740,0,0,[[3,0,0]],null]],"end":{"ticks":888,"stats":{"actions":12,"jumps":2,"hits":9,"damage":318,"airborne":3,"finishers":3,"launches":2},"counts":{"slide":2,"jump":2,"uppercut":1,"rush":2,"kick":2,"wall":1,"sweep":1,"wing":1},"pose":[1444630,2320000,0,0,0,"",0],"targets":[[4806980,2320000,618,0,150,0,0],[5132269,3011511,509,-86,96,0,0],[3870000,2610000,80,-86,36,0,0],[4210000,1620000,466,-405,36,0,0],[6230000,1830000,0,0,0,0,0],[6230000,2810000,0,0,0,0,0]],"cooldown":{"rising":391,"vortex":881,"wings":1102},"queue":[],"chain":[],"casts":[2,0,0],"kit":{"schema":"body-kit/1","slots":["dash","attack","fire"],"groups":{"dash":{"mode":"weighted","weights":{"rush":55,"slide":45}},"attack":{"mode":"weighted","weights":{"punch":40,"kick":35,"sweep":25}},"jump":{"mode":"weighted","weights":{"jump":100}},"fire":{"mode":"weighted","weights":{"spray":100}}}},"random":[[3895459509,1],[3551730624,2],[1455969460,0],[3301751100,-1]]}}`);
const oldTrace='f1f943894666a27ed8d2b53652e220afc228b84dd55f951df99c97170cb0eb0a';
function stress(practice,steps,each,legacy=false){
  const ctx=T.session(kit,4321,null,null,practice);
  if(legacy){ctx.game.legacyValues=true;delete ctx.record.actionOnly}
  let n=4321,x=0,y=0;
  const rnd=m=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n*m/4294967296)};
  for(let i=0;i<steps;i++){
    if(i%36===0){x=rnd(3)-1;y=rnd(3)-1}
    const input={x,y,edges:rnd(10)?[]:[{slot:rnd(3)+1}]};
    if(i%177===0)input.kit=K.equip(ctx.game.kit,rnd(3)+1,K.ids[rnd(K.ids.length)]);
    T.tick(ctx,input);each?.(ctx.game);
  }
  return ctx;
}
test('A recording from before the options still verifies',()=>{
  assert(!('practice' in oldTape));assert(T.verify(oldTape));
  assert.deepEqual(T.open(oldTape).game.practice,standard);
  assert(T.verify({...oldTape,practice:null}));
  // The same intent is really different under other rules, so the match above is meaningful.
  assert(!T.verify({...oldTape,practice:{combos:false}}));
});
test('Legacy replay matches the earlier engine at every step',()=>{
  const hash=createHash('sha256');
  stress(undefined,7200,g=>hash.update(JSON.stringify([T.digest(g),S.offers(g),
    Object.keys(K.routes).map(k=>S.progress(g,k)),g.events.map(e=>e.type)])),true);
  assert.equal(hash.digest('hex'),oldTrace);
});
test('Action practice preserves motion and contacts while omitting the historical numeric counters',()=>{
  function trace(legacy){
    const hash=createHash('sha256');
    const ctx=stress(undefined,7200,g=>{
      const d=T.digest(g);
      if(!legacy){assert.equal(d.stats.damage,0);assert(d.targets.every(t=>t[4]===0))}
      delete d.stats.damage;for(const row of d.targets)row.splice(4,1);
      hash.update(JSON.stringify([d,S.offers(g),g.events.map(e=>e.type)]));
    },legacy);
    assert(T.verify(T.finish(ctx)));
    assert(ctx.game.stats.hits>0);
    return hash.digest('hex');
  }
  assert.equal(trace(false),trace(true));
});

for(const [slots,key,cfg] of combos){
  for(const focusPercent of [10,15,50])test(key+' focus ramp at '+focusPercent+'%',()=>{
    const g=open(game(cfg,{focus:true,focusPercent},lane),slots,30),low=focusPercent/100,rates=[g.rate];
    assert.equal(offer(g).key,key);assert.equal(g.rate,1);
    for(let i=0;i<10;i++){S.step(g);rates.push(g.rate)}
    assert(rates.every((r,i)=>!i||r<rates[i-1]&&rates[i-1]-r<.15));assert.equal(g.rate,low);
    const from=g.tick;wait(g,20);
    assert.equal(g.tick-from,20*low);assert.equal(g.rate,low);
    while(offer(g))S.step(g);
    const back=[g.rate];
    for(let i=0;i<14;i++){S.step(g);back.push(g.rate)}
    assert(back[0]>low&&back.every((r,i)=>!i||r>back[i-1]));assert.equal(g.rate,1);
    assert.equal(g.stats.finishers,0);assert.deepEqual(g.cooldown,{});
  });
  test(key+' last valid and first late press',()=>{
    for(const focus of [false,true])for(const focusPercent of [10,50])for(const gap of [1,12,70])for(const late of [0,1]){
      const g=open(game(cfg,{focus,focusPercent},lane),slots,gap),left=offer(g).left;
      assert(left>0);wait(g,left-1+late);
      press(g,slots[2]);assert.equal(g.events.some(e=>e.type==='commit'),!late);
      wait(g,260);
      const label=[key,focus,focusPercent,gap,late].join(' ');
      assert.equal(g.trail.at(-1).route,late?'':key,label);
      assert.equal(g.stats.finishers,late?0:1,label);assert.equal(g.stats.actions,3,label);
      assert.equal(g.rate,1);assert.equal(g.w.p.z,0);assert.equal(g.queue.length,0);
    }
  });
  test(key+' bursts, quick keys and a slow finish',()=>{
    for(const dash of ['rush','slide'])for(const gap of [0,1,3,12,28,60]){
      const solo=K.change(cfg,'dash',{weights:{rush:Number(dash==='rush'),slide:Number(dash==='slide')}});
      const g=game(solo,{focus:true});
      if(!gap)press(g,slots);else for(const n of slots){press(g,n);wait(g,gap-1)}
      wait(g,230);
      assert.equal(g.trail.at(-1).route,key,dash+' '+gap);assert.equal(g.stats.finishers,1);
      assert.deepEqual(Object.keys(g.cooldown),[key]);assert.equal(g.rate,1);assert.equal(g.w.p.z,0);
      assert(cfg===fire?g.w.targets.some(t=>t[key==='wings'?'wing':'spin']>0):g.stats.launches>0,'real contact');
    }
  });
}
test('Focus stretches one unchanged scene, applied once',()=>{
  // The openers land before the lens closes, so both games share every scene step.
  const state=g=>JSON.stringify([T.digest(g).pose,T.digest(g).targets,g.freeze,g.w.flames.length]);
  for(const [slots,key,cfg] of combos){
    const a=open(game(cfg),slots,30),b=open(game(cfg,{focus:true}),slots,30),plain=[],focused=[];
    for(let i=0;i<90;i++){S.step(a);plain.push(state(a))}
    let due=0,ran=0;
    for(let i=0,seen=state(b);i<400;i++){
      const tick=b.tick,freeze=b.freeze;S.step(b);
      // Contact pauses share the same slowed clock as movement.
      due+=b.rate;ran+=Number(b.tick!==tick||b.freeze!==freeze);assert(Math.abs(due-ran)<1.0001);
      assert(b.tick-tick===0||b.tick-tick===1);assert.equal(b.w.clock,b.tick);
      assert.equal(b.w.scale,1);assert.equal(b.w.slow,0);
      if(b.tick!==tick||b.freeze!==freeze)focused.push(seen=state(b));
      else assert.equal(state(b),seen,'a held step moved something');
    }
    assert(b.clock-b.tick>40);assert.deepEqual(focused.slice(0,90),plain,key);
  }
});
test('A second key waits at full speed and starts focus when its move begins',()=>{
  const g=game(fire,{focus:true},lane);press(g,'12');
  while(g.queue.length){assert.equal(g.rate,1);S.step(g)}
  assert.equal(g.action.family,'attack');assert.equal(g.clock,23);
  S.step(g);assert(g.rate<1);wait(g,9);assert.equal(g.rate,.15);
});
test('An unused jump offer ends in an ordinary landing',()=>{
  for(const slots of ['13','31']){
    const g=open(game(kit,{focus:true},lane),slots),h=open(game(kit,{},lane),slots);
    const heights=v=>{const out={};for(let i=0;i<260;i++){S.step(v);out[v.tick]=v.w.p.z}return out};
    const slow=heights(g),plain=heights(h);
    for(let t=20;t<150;t++)assert.equal(slow[t],plain[t]);
    assert.equal(g.w.p.z,0);assert.equal(g.w.p.air,false);assert.equal(g.rate,1);
    assert.equal(g.stats.finishers+g.stats.launches,0);assert.deepEqual(g.cooldown,{});
    press(g,'2');assert.equal(g.trail.at(-1).route,'');
  }
});
test('Displayed time counts down to a landing in input steps',()=>{
  let bounded=0;
  for(const focus of [false,true])for(const focusPercent of [10,33,50])for(const gap of [30,75,90]){
    const g=open(game(kit,{focus,focusPercent,physicalWindow:120},lane),'31',gap);
    const first=offer(g).left,scene=S.AIR-g.flight.age;
    assert(focus?first>scene:first===scene);if(first<120)bounded++;
    for(let left=first;left>0;left--){assert.equal(offer(g)?.left,left);assert.equal(offer(g).span,120);S.step(g)}
    if(first<120){assert.equal(g.w.p.air,false);assert.equal(offer(g),undefined)}
    else assert.equal(offer(g).left,0);
  }
  assert(bounded>9);
});
test('A jump still in the queue never promises more than its arc',()=>{
  for(const [slots,last,key] of [['213','2','rising'],['123','1','flying']])for(const physicalWindow of [72,120]){
    const g=game(kit,{physicalWindow},lane);for(const n of slots)press(g,n);
    let left=S.progress(g,key).left,queued=0;
    assert.equal(left,Math.min(physicalWindow,96));
    while(left>1){
      queued+=g.queue.length;S.step(g);
      const now=S.progress(g,key).left;assert(now>=left-1);left=now;
    }
    assert(queued>0);press(g,last);wait(g,200);assert.equal(g.trail.at(-1).route,key);
  }
});
for(const physicalWindow of [24,72,120])test('Physical window '+physicalWindow,()=>{
  for(const [slots,key,cfg] of combos){
    const g=open(game(cfg,{physicalWindow},lane),slots),p=S.progress(g,key),span=cfg===fire?120:physicalWindow;
    assert.equal(p.span,span);assert.equal(p.left,cfg===fire?120:Math.min(span,S.AIR-g.flight.age));
    assert.deepEqual(offer(g),p);
  }
  // A pack recipe keeps its own window, also beside the stock three.
  const pack={schema:'skill-pack/1',id:'pulse',name:'Pulse',kind:'body',
    moves:[{id:'palm',from:'punch',weight:100},{id:'pulsewave',from:'sweep'}],
    routes:[{id:'pushcombo',path:['dash','attack','pulse'],move:'pulsewave',window:50}]};
  const catalog=BodyRegistry.extend(K,pack),cfg=catalog.equip(catalog.defaults(),3,'pulse');
  assert.equal(offer(open(S.create({catalog,kit:cfg,practice:{physicalWindow}}),'12')).span,50);
  assert.equal(offer(open(S.create({catalog,practice:{physicalWindow}}),'13')).span,physicalWindow);
});
test('Combos off leaves single actions and no focus',()=>{
  for(const [slots,,cfg] of combos)for(const gap of [1,12]){
    const g=game(cfg,{combos:false,focus:true});
    const watch=n=>{for(let i=0;i<n;i++){S.step(g);assert.equal(g.rate,1);assert.deepEqual(S.offers(g),[])}};
    for(const n of slots){press(g,n);watch(gap-1)}
    S.configure(g,K.equip(cfg,1,cfg.slots[1]));S.configure(g,cfg);watch(200);
    assert.equal(g.stats.finishers+g.stats.launches,0);assert(g.trail.every(e=>!e.route));
  }
  for(const cfg of [kit,fire])for(const n of '123'){
    const a=game(cfg,{combos:false}),b=game(cfg);
    for(const g of [a,b]){press(g,n);wait(g,150)}
    assert.deepEqual(T.digest(a),T.digest(b));
  }
});
test('Cooldown off repeats every finisher with real contacts',()=>{
  for(const [slots,key,cfg] of combos)for(const cooldown of [false,true]){
    const g=game(cfg,{cooldown}),hits=[];
    for(let round=0;round<2;round++){
      const before=g.stats.hits;
      for(const n of slots){press(g,n);wait(g,11)}
      wait(g,cfg===fire?230:200);hits.push(g.stats.hits-before);
      // By the end of a second round the first cooldown has run out on its own.
      if(!round||!cooldown)assert.equal(S.remaining(g,key)>0,cooldown);
    }
    assert.equal(g.stats.finishers,cooldown?1:2,key);
    if(!cooldown){assert.deepEqual(g.cooldown,{});assert(hits.every(n=>n>0),key+' '+hits)}
  }
});
test('Recordings carry the options and reproduce them',()=>{
  for(const practice of [{focus:true},{focus:true,focusPercent:37,physicalWindow:120,cooldown:false},{combos:false},{physicalWindow:24}]){
    let slow=0;
    const ctx=stress(practice,7200,g=>{
      if(g.rate<1)slow++;
      assert(g.rate<=1&&g.rate>=g.practice.focusPercent/100);assert(g.queue.length<=3);
    });
    const r=JSON.parse(JSON.stringify(T.finish(ctx)));
    assert.deepEqual(r.practice,{...standard,...practice});assert(T.verify(r));
    assert.deepEqual(T.open(r).game.practice,ctx.game.practice);
    assert.equal(slow>0,!!practice.focus);
    // Changing any option that this run used must break the match.
    if(practice.focus)assert(!T.verify({...r,practice:{...r.practice,focusPercent:r.practice.focusPercent+1}}));
    assert(!T.verify({...r,practice:undefined}));
    assert.throws(()=>T.open({...r,practice:{...r.practice,focusPercent:60}}),RangeError);
    assert.throws(()=>T.open({...r,practice:'focus'}),RangeError);
  }
});
console.log('Practice:',passed,'test cases passed.');
