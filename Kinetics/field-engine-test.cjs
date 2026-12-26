/* Run directly or through check.cjs. No source catalog or browser is needed. */
'use strict';
const assert=require('node:assert/strict');
const {simulation:S,catalog:K,tapes:T,field:F}=require('./runtime.cjs').engine();
const body=K.defaults(),fire=K.equip(body,3,'fire');
function lane(){
  const enemy={id:'training-dummy',name:'训练人偶',visualId:'city-target',radius:10};
  return {schema:'street-scene/1',map:{id:'trial-lane',name:'测试直道',group:'experiment'},
    geometry:{bounds:CityLayout.original().bounds,spawn:{x:210,y:232},props:[]},
    entities:[{id:'far',x:460,y:232,enemy},{id:'lead',x:330,y:232,enemy}]};
}
function trial(scene,kit,keys){
  const ctx=T.session(kit,713,null,null,null,scene),g=ctx.game,events=[];
  let peak=0,travel=0;
  for(let i=0;i<220;i++){
    const slot=keys[i/12];
    T.tick(ctx,slot?{edges:[{slot:+slot}]}:{});
    events.push(...g.events.filter(e=>e.target!=null));
    for(const t of g.w.targets){
      peak=Math.max(peak,t.z);
      travel=Math.max(travel,Math.hypot(t.x-t.hx,t.y-t.hy));
    }
  }
  assert.equal(g.stats.damage,0);
  assert(g.w.targets.every(t=>!t.damage&&!t.z&&!t.flight));
  const tape=JSON.parse(JSON.stringify(T.finish(ctx)));
  assert(T.verify(tape));
  return {tape,events,peak,travel};
}

// Legacy geometry and the automatic formation give way to the explicit list.
const layout=CityLayout.pack(CityLayout.original(),{...CitySim.defaults(),speed:205},true);
const input=lane(),ctx=T.session(body,19,layout,null,null,input),{scene,w}=ctx.game;
assert.equal(ctx.record.scene,scene);
assert(Object.isFrozen(scene.entities[0].enemy)&&Object.isFrozen(scene.geometry.props));
input.entities.reverse();input.geometry.spawn.x=120;
assert.deepEqual(scene,lane());
assert.equal(w.settings.speed,205);assert.equal(w.p.x,210);
assert.deepEqual(w.targets.map(t=>[t.entityId,t.hx,t.r,t.enemy.visualId]),
  [['far',460,10,'city-target'],['lead',330,10,'city-target']]);
for(let i=0;i<110;i++)T.tick(ctx,{x:1});
assert.equal(w.p.x,312); // Player radius 8 meets the radius-10 target at x=330.
assert(T.verify(T.finish(ctx)));

const strike=trial(scene,body,'132');
assert(strike.peak>70&&strike.travel>20);
for(const type of ['launch','drop'])assert(strike.events.some(e=>e.type===type&&e.target==='lead'));
assert.equal(strike.events.filter(e=>e.id==='uppercut'&&e.target==='lead').length,1);
for(const [keys,id] of [['3','spray'],['123','wall'],['213','wing']]){
  const {events,travel}=trial(scene,fire,keys);
  assert(travel>5&&events.some(e=>e.id===id&&e.target==='lead'));
  if(id==='wing')assert(events.some(e=>e.id===id&&e.target==='far'));
}
const cover=lane();
cover.geometry.props.push({id:'cover',kind:'crate',x:230,y:220,w:36,h:27});
assert.equal(trial(cover,fire,'3').events.length,0);
assert.equal(trial(cover,body,'312').events.length,0);
const empty=F.clear(cover),g=S.create({scene:empty,layout});
for(let i=0;i<75;i++)S.step(g,{x:1});
assert.equal(g.w.p.x,222);assert.deepEqual(g.w.targets,[]);
assert.deepEqual(trial(empty,fire,'213').tape.end.targets,[]);

const record=structuredClone(strike.tape),player=T.open(record);
assert.deepEqual(player.game.scene,scene);
record.scene.map.name='已修改';
assert.deepEqual(player.game.scene,scene);
assert(!T.verify(record)); // A valid rename cannot silently change an archived take.
for(const change of [r=>delete r.scene,r=>r.scene=null,r=>r.actionOnly=false,
  r=>r.scene.entities[0].id='lead',r=>r.scene.entities[0].enemy.visualId='missing']){
  const bad=structuredClone(strike.tape);change(bad);
  assert.throws(()=>T.open(bad));
}
const legacy=trial(null,fire,'3');
assert.equal(T.open(legacy.tape).game.scene,null);
assert(!('scene' in legacy.tape)&&!('sceneTag' in legacy.tape.end));
assert(legacy.events.some(e=>e.target===0));
console.log('Field engine: contacts, launch, recoil, collisions, snapshot replay and legacy IDs passed.');
