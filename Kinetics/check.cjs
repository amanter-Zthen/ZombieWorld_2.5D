/* Run with Node 24. --all includes the original suite without editing it.
   An optional JSON argument compiles and exercises a new skill pack. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
for(const name of ['../Lab/stage','../Lab/core','../Lab/layout','../Lab/figure','./registry','./catalog','./assembly','./field','./city-port','./engine','./tape','./poses','./library']){
  require(name+'.js');
}
const K=BodyKit,S=BodySim,T=BodyTape;
const kit=K.normalize(K.defaults()),fire=K.equip(kit,3,'fire');
const game=(cfg=kit,extra={})=>S.create({kit:cfg,...extra});
const press=(g,s)=>S.step(g,{edges:[...String(s)].map(n=>({slot:+n}))});
const wait=(g,n,input={})=>{for(let t=0;t<n;t++)S.step(g,input)};
function play(g,slots,gap=12){
  if(!gap)press(g,slots);
  else for(const n of slots){press(g,n);wait(g,gap-1)}
  wait(g,185);return g;
}
function solo(key,id,cfg=kit){
  return K.change(cfg,key,{weights:Object.fromEntries(K.families[key].moves.map(([n])=>[n,n===id?100:0]))});
}
let passed=0;
function test(label,fn){
  try{fn();passed++}catch(e){console.error('FAILED:',label);throw e}
}
const sample=JSON.parse(read('index.html').match(/<textarea id="pack"[^>]*>([\s\S]+?)<\/textarea>/)[1]);
test('Three slots and exclusive pools',()=>{
  assert.deepEqual(K.available(kit),['rising','falling','flying']);
  assert.deepEqual(K.available(fire),['vortex','wings']);
  assert.deepEqual(K.equip(kit,2,'dash').slots,['attack','dash','jump']);
  assert.deepEqual(K.equip(kit,2,'fire').slots,['dash','fire','jump']);
  assert.throws(()=>K.equip(kit,4,'jump'));
  assert.throws(()=>K.normalize({...kit,slots:['dash','jump','jump']}));
  assert.throws(()=>K.normalize({...kit,slots:['fire','attack','jump','dash']}));
  assert.throws(()=>S.step(game(),{edges:[{slot:4}]}));
  assert.throws(()=>S.step(game(),{x:NaN}));
});
test('Empty slots are silent, including all three at once',()=>{
  const one=K.equip(kit,2,null),none=K.equip(K.equip(one,3,null),1,null);
  assert.deepEqual(none.slots,[null,null,null]);
  assert.deepEqual(K.available(one),[]);
  assert.deepEqual(K.equip(one,2,'jump').slots,['dash','jump',null]);
  assert.deepEqual(BodyAssembly.migrate(K,one),one);
  assert.equal(SkillLibrary.active(K,none).size,0);
  const g=game(none),untouched=game(none);play(g,'123',0);wait(untouched,g.clock);
  assert.deepEqual(T.digest(g),T.digest(untouched));
  assert.equal(play(game(one),'132').stats.jumps,1);
  assert.throws(()=>K.normalize({...kit,slots:[null,null,'missing']}));
  assert.throws(()=>K.normalize({...kit,slots:[null,,'dash']}));
});
test('Each route has an independent switch, carried across hardware bindings',()=>{
  const disabled=K.setRoute(kit,'rising',false);
  assert.deepEqual(K.available(disabled),['falling','flying']);
  assert.deepEqual(K.compatible(disabled),K.available(kit));
  const normal=play(game(disabled),'132');
  assert.equal(normal.stats.finishers,0);assert.equal(normal.stats.jumps,1);assert.equal(normal.stats.actions,3);
  assert.equal(play(game(disabled),'312').counts.slam,1);
  assert.equal(play(game(disabled),'231').counts.ram,1);
  assert.equal(play(game(K.equip(disabled,1,'attack')),'231').stats.finishers,0);
  assert.deepEqual(K.setRoute(disabled,'rising',true),kit);
  assert.throws(()=>K.normalize({...kit,disabledRoutes:['rising','rising']}));
  assert.throws(()=>K.setRoute(kit,'missing',true));
  const unlit=K.setRoute(fire,'wings',false);
  assert.equal(play(game(unlit),'213').stats.finishers,0);assert.equal(play(game(unlit),'123').counts.wall,1);
});
test('Removed finishers leave queued ordinary inputs intact and never reset cooldowns',()=>{
  const off=K.setRoute(kit,'rising',false),g=game();
  press(g,'132');assert(g.queue.some(e=>e.route==='rising'));
  S.configure(g,off);assert(!g.queue.some(e=>e.route==='rising'));
  wait(g,130);assert.equal(g.stats.jumps,1);assert.equal(g.stats.finishers,0);
  const h=game();press(h,'132');wait(h,28);assert.equal(h.stats.finishers,1);
  const remaining=S.remaining(h,'rising');assert(remaining>0);
  S.configure(h,off);S.configure(h,kit);assert.equal(S.remaining(h,'rising'),remaining);
  assert.equal(h.action.id,'uppercut');
});
test('Two simultaneous probability editors preserve independent groups and exact totals',()=>{
  const dash=K.percent(kit,'dash','rush',78);
  for(let n=0;n<=100;n++){
    const cfg=K.percent(dash,'attack','punch',n);
    assert.deepEqual(cfg.groups.dash.weights,{rush:78,slide:22});
    assert.equal(cfg.groups.attack.weights.punch,n);
    assert.equal(Object.values(cfg.groups.attack.weights).reduce((a,b)=>a+b,0),100);
  }
  const locked=K.percent(kit,'attack','punch',100);
  assert.deepEqual(K.percent(locked,'attack','sweep',37).groups.attack.weights,{punch:63,kick:0,sweep:37});
  assert.throws(()=>K.percent(kit,'jump','jump',70));
  assert.throws(()=>K.percent(kit,'attack','sweep',101));
});
test('Tapes preserve empty keys, individual route switches, and simultaneous tuning',()=>{
  const run=T.session(kit,231);
  let cfg=K.setRoute(K.equip(kit,3,null),'falling',false);
  T.tick(run,{kit:cfg,edges:[{slot:3}]});
  cfg=K.percent(K.percent(K.equip(cfg,3,'jump'),'dash','slide',60),'attack','kick',25);
  T.tick(run,{kit:cfg,edges:[{slot:3},{slot:1},{slot:2}]});
  for(let i=0;i<140;i++)T.tick(run);
  assert.equal(run.game.stats.finishers,0);assert.equal(run.game.stats.jumps,1);
  assert(T.verify(JSON.parse(JSON.stringify(T.finish(run)))));
});
test('Zero, negative and fractional weights fail before changing state',()=>{
  const g=game();
  for(const n of [0,-1,.5,101,NaN]){
    const raw=K.defaults();raw.groups.attack.weights={punch:n,kick:0,sweep:0};
    assert.throws(()=>S.configure(g,raw));assert.deepEqual(g.kit,kit);
  }
});
test('Weights are normalized, disabled moves never roll and other keys are independent',()=>{
  const a=K.streams(527),b=K.streams(527);
  const w=K.change(kit,'attack',{weights:{punch:1,kick:3,sweep:0}});
  assert.deepEqual(K.chances(w,'attack'),[.25,.75,0]);
  let first=0;
  for(let i=0;i<20000;i++){
    const pick=K.choose(w,'attack',a);
    K.choose(w,'dash',b);assert.equal(pick,K.choose(w,'attack',b));
    if(pick==='punch')first++;else assert.equal(pick,'kick');
  }
  assert(first>4700&&first<5300);console.log('Weighted 1:3:0, n=20000:',first,20000-first,0);
});
test('Fixed one or cycle through two',()=>{
  const a=K.streams(88);
  for(const [id] of K.families.attack.moves)assert.equal(K.choose(solo('attack',id),'attack',a),id);
  const cfg=K.change(kit,'attack',{mode:'cycle',weights:{punch:1,kick:0,sweep:29}});
  const cases=K.streams(88);
  assert.deepEqual(Array.from({length:5},()=>K.choose(cfg,'attack',cases)),['punch','sweep','punch','sweep','punch']);
});
test('A queued attack keeps its choice when edited mid-chain',()=>{
  const g=game(solo('attack','kick'));
  press(g,'22');assert.equal(g.queue[0].id,'kick');
  S.configure(g,solo('attack','punch'));wait(g,65);press(g,'2');
  assert.deepEqual(g.trail.map(e=>e.id),['kick','kick','punch']);
});
test('No roll for a rejected edge',()=>{
  const g=game(),h=game();press(g,'2222');press(h,'222');
  assert.deepEqual(g.random,h.random);assert(g.events.some(e=>e.type==='reject'));
});
test('Bare jump and dash then jump complete exactly the same vertical arc',()=>{
  const g=game(),h=game();
  press(g,'1');wait(g,36);press(g,'3');press(h,'3');
  for(let i=0;i<S.AIR;i++){assert.equal(g.w.p.z,h.w.p.z);assert.equal(g.w.p.vz,h.w.p.vz);S.step(g);S.step(h)}
  assert.equal(g.w.p.z,0);assert.equal(g.stats.launches,0);assert.equal(g.stats.finishers,0);
  assert.deepEqual(g.cooldown,{});
});
test('Midair repeat cannot create another jump',()=>{
  const g=game();press(g,'33');press(g,'3');assert.equal(g.stats.jumps,1);
  wait(g,S.AIR);press(g,'3');assert.equal(g.stats.jumps,2);
});
for(const [prefix,key] of [['13','rising'],['31','falling'],['23','flying']]){
  for(const gap of [71,72,73]){
    test(key+' input boundary '+gap,()=>{
      const g=game();press(g,prefix[0]);wait(g,9);press(g,prefix[1]);wait(g,gap-1);
      press(g,key==='flying'?'1':'2');wait(g,145);
      assert.equal(g.trail.at(-1).route,gap<=72?key:'');
      if(gap>72){assert.equal(g.stats.launches,0);assert.deepEqual(g.cooldown,{})}
      assert.equal(g.w.p.z,0);
    });
  }
}
test('Jump landing closes an otherwise fresh dash prefix',()=>{
  const g=game();press(g,'3');wait(g,79);press(g,'1');wait(g,32);
  assert.equal(g.w.p.air,false);press(g,'2');wait(g,80);assert.equal(g.stats.finishers,0);
});
for(const [command,key] of [['132','rising'],['312','falling'],['231','flying'],['123','vortex'],['213','wings']]){
  const cfg=K.routes[key].element?fire:kit;
  for(const gap of [0,12,28])for(const dash of ['rush','slide']){
    test(key+' '+dash+' gap '+gap,()=>{
      const g=play(game(solo('dash',dash,cfg)),command,gap);
      assert.equal(g.trail.at(-1).route,key);
      assert.equal(g.stats.finishers,1);assert.deepEqual(Object.keys(g.cooldown),[key]);
      assert.equal(g.w.p.z,0);
      if(cfg===fire){
        assert(g.w.targets.some(t=>t[key==='wings'?'wing':'spin']>0));
        assert.equal(g.stats.jumps,0);
      }else{
        assert.equal(g.w.cast,0);
        assert(g.stats.launches>=(key==='flying'?1:2),'expected real launch contacts');
        assert(g.w.targets.every(t=>t.z===0));
      }
    });
  }
}
test('A slam has one ground impact and does not hit a target twice',()=>{
  const g=game(),contacts=new Set();press(g,'312');
  let land=0;
  for(let i=0;i<150;i++){
    S.step(g);
    if(g.events.some(e=>e.type==='land')){land++;assert.equal(g.action.age,g.action.wind)}
    for(const e of g.events)if(e.type==='launch'){
      assert.equal(g.w.p.z,0);assert(!contacts.has(e.target));contacts.add(e.target);
    }
  }
  assert.equal(land,1);assert(contacts.size>=2);
});
test('The uppercut only connects on the forward scoop',()=>{
  const g=game();press(g,'132');let peak=0;
  for(let i=0;i<175;i++){
    S.step(g);peak=Math.max(peak,...g.w.targets.map(t=>t.z));
    if(g.events.some(e=>e.type==='launch'))assert(g.action.age>=7&&g.action.age<=12);
  }
  assert(peak>70);
});
test('Slot edits clear queued inputs and old prefixes',()=>{
  const g=game();press(g,'12');assert(g.queue.length);
  S.configure(g,fire);press(g,'3');wait(g,90);assert.equal(g.stats.finishers,0);
  assert.equal(g.stats.jumps,0);assert.equal(g.trail.at(-1).id,'spray');
});
test('Independent cooldowns survive swapping out and back',()=>{
  const g=game(fire);press(g,'123');wait(g,160);const n=S.remaining(g,'vortex');assert(n>0);
  S.configure(g,kit);S.configure(g,fire);assert.equal(S.remaining(g,'vortex'),n);
  assert.equal(S.remaining(g,'wings'),0);
  press(g,'123');wait(g,120);assert.equal(g.stats.finishers,1);assert.equal(g.trail.at(-1).id,'spray');
  press(g,'213');wait(g,85);assert.equal(g.trail.at(-1).route,'wings');
});
test('A prefix typed on cooldown cannot trigger across its expiry',()=>{
  const g=game(fire);g.cooldown.vortex=15;
  press(g,'1');wait(g,17);press(g,'23');wait(g,77);assert.equal(g.stats.finishers,0);
});
for(const gap of [120,121])test('Legacy fire window '+gap,()=>{
  const g=game(fire);press(g,'12');wait(g,gap-1);press(g,'3');wait(g,135);
  assert.equal(g.stats.finishers,gap===120?1:0);
});
test('Legacy shot is ordinary without the other two inputs',()=>{
  const g=play(game(fire),'3');
  assert.equal(g.w.cast,1);assert(g.w.targets.some(t=>t.fire>0));
  assert(g.w.targets.every(t=>!t.wing&&t.spin===-1));assert.equal(g.stats.finishers,0);
});
test('Every permutation resolves to the same moves and special',()=>{
  for(const base of [kit,fire])for(const a of base.slots)for(const b of base.slots.filter(k=>k!==a)){
    const c=base.slots.find(k=>k!==a&&k!==b);
    const cfg=K.normalize({...base,slots:[a,b,c]});
    for(const key of K.available(cfg)){
      const g=play(game(cfg),K.buttons(cfg,key));
      assert.equal(g.trail.at(-1).route,key);
    }
  }
});
test('The leg of a wing dash covers two strides in an empty lane',()=>{
  const map=CityLayout.original();map.props=[];map.target={x:150,y:90,r:10};
  const layout=CityLayout.pack(map,{...CitySim.defaults(),formation:false},true);
  for(const move of ['rush','slide']){
    const cfg=solo('dash',move,fire),g=game(cfg,{layout});
    press(g,'213');wait(g,125);
    assert(Math.abs(g.w.p.x-g.dash.x-190)<.001);
    assert.equal(g.stats.hits,0);
  }
});
test('Tall cover blocks travel and the shockwave, a low barrier permits a jump',()=>{
  const map=CityLayout.original();map.spawn={x:360,y:232};map.target={x:429,y:232,r:10};
  const opts=()=>({layout:CityLayout.pack(map,{...CitySim.defaults(),formation:false},true)});
  map.props=[{id:'box',kind:'crate',x:380,y:220,w:36,h:27}];
  const g=play(game(kit,opts()),'312');
  assert(g.w.p.x<=372.001);assert.equal(g.stats.hits,0);
  map.props=[{id:'fence',kind:'barrier',x:335,y:185,w:80,h:14}];
  const low=game(kit,opts());press(low,'3');wait(low,99,{y:-1});
  assert(low.w.p.y<170);assert.equal(low.w.p.z,0);
});
test('Jump clearance is local to the player, including during target recoil',()=>{
  const map=CityLayout.original();
  const post={id:'test-post',kind:'post',x:385,y:226,w:18,h:15};
  map.props=[post];map.spawn={x:375,y:232};map.target={x:414,y:232,r:10};
  const layout=CityLayout.pack(map,{...CitySim.defaults(),formation:false},true);
  const g=game(kit,{layout});press(g,'3');wait(g,19);
  assert(g.w.p.z>19);
  const t=g.w.targets[0];t.vx=-490;t.wait=65;
  for(let i=0;i<112;i++){
    S.step(g);
    assert(!CitySim.blocked(t.x,t.y,post,t.r),'A ground target overlapped the post');
  }
});
test('Each archived City 07 map can be imported without interpreting its keys',()=>{
  for(const name of fs.readdirSync(path.resolve(__dirname,'../TestRecords')).filter(n=>/^C07-.*(?<!report)\.json$/.test(n))){
    const r=JSON.parse(read('../TestRecords/'+name));
    const g=game(kit,{layout:JSON.stringify(r.config)});
    assert.deepEqual(g.kit.slots,kit.slots);assert.equal(g.w.p.x,r.config.map.spawn.x);
  }
});
test('An experiment is isolated and can play an actual new combo',()=>{
  const catalog=BodyRegistry.extend(K,sample),cfg=catalog.equip(catalog.defaults(),3,sample.id);
  const g=play(game(cfg,{catalog}),'123');
  assert.equal(g.trail.at(-1).route,'windbreak');assert(g.stats.launches>0);
  assert(!K.families.wind);assert.equal(g.w.cast,0);
  const rec=T.session(cfg,77,null,sample);T.tick(rec,{edges:[{slot:1},{slot:2},{slot:3}]});
  for(let i=0;i<135;i++)T.tick(rec);
  const data=JSON.parse(JSON.stringify(T.finish(rec)));
  assert(T.verify(data));
  data.end.stats.hits++;assert(!T.verify(data));
});
test('Invalid manifests fail without changing the existing catalog',()=>{
  const reject=patch=>assert.throws(()=>BodyRegistry.extend(K,{...sample,...patch}));
  reject({id:'attack'});reject({id:'__proto__'});reject({moves:[]});reject({evil:'extra'});
  reject({moves:[{...sample.moves[0],reach:999}]});
  reject({moves:[{...sample.moves[0],from:'wing'}]});
  reject({routes:[{...sample.routes[0],path:['dash','jump','attack','wind']}]});
  reject({routes:[{...sample.routes[0],path:['dash','attack','fire']}]});
  reject({routes:[sample.routes[0],{...sample.routes[0],id:'dupe'}]});
  assert.equal(Object.keys(K.families).length,4);
});
test('Malformed recordings cannot inject a fourth button or unbounded work',()=>{
  const ctx=T.session(kit,5);T.tick(ctx,{edges:[{slot:1}]});
  const r=T.finish(ctx);
  for(const changes of [{schema:'city-run/1'},{steps:1e9},{seed:0},{revision:'other'},{commands:[[0,0,0,[[4,0,0]],null]]}])
    assert.throws(()=>T.open({...r,...changes}));
});
test('Two-minute deterministic stress run with live loadouts, cooldowns and inputs',()=>{
  const ctx=T.session(kit,4321);
  let seed=343;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
  let x=0,y=0;
  for(let i=0;i<14400;i++){
    if(i%36===0){x=rnd(3)-1;y=rnd(3)-1}
    const g=ctx.game,input={x,y,edges:rnd(10)?[]:[{slot:rnd(3)+1}]};
    if(i%177===0)input.kit=K.equip(g.kit,rnd(3)+1,K.ids[rnd(K.ids.length)]);
    else if(i%247===0)input.kit=solo('attack',['punch','sweep','kick'][rnd(3)],g.kit);
    T.tick(ctx,input);
    assert(g.queue.length<=3);
    for(const p of [g.w.p,...g.w.targets]){
      assert([p.x,p.y,p.z,p.vx,p.vy].every(Number.isFinite));assert(p.z>=0);
    }
    const w=g.w;
    if(!w.p.air)assert(w.map.props.every(o=>!CitySim.blocked(w.p.x,w.p.y,o,w.p.r)));
    for(const t of w.targets)assert(w.map.props.every(o=>!CitySim.blocked(t.x,t.y,o,t.r)));
  }
  const r=JSON.parse(JSON.stringify(T.finish(ctx)));
  assert(T.verify(r));assert(r.end.stats.actions>450);
  console.log('Replay matched:',r.steps,'ticks,',r.commands.length,'input records,',r.end.stats.actions,'actions.');
});
test('Pose samples are finite and restore the canvas',()=>{
  const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  let depth=0,total=0;
  const ctx=new Proxy({save(){depth++},restore(){depth--;assert(depth>=0)}},{get:(target,k)=>target[k]||((...args)=>{assert(args.every(v=>typeof v!=='number'||Number.isFinite(v)))})});
  for(const [x,y] of directions)for(const air of [false,true]){
    const len=Math.hypot(x,y),fx=x/len,fy=y/len;
    const p=Object.freeze({x:380,y:220,fx,fy,air,z:air?40:0,vz:air?130:0,walk:.4,cycle:.4,land:0});
    for(const m of Object.values(K.moves).filter(m=>m.effect==='strike')){
      for(let age=0;age<m.duration;age++){
        MannequinPoses.draw(ctx,p,Object.freeze({...m,id:m.pose,age,fx,fy}),age);assert.equal(depth,0);total++;
      }
    }
  }
  console.log('Sampled',total,'joint poses.');
});
test('Pack probe runs every variant, verifies playback and leaves the active view untouched',()=>{
  const g=play(game(),'132'),before=T.digest(g);
  const results=T.probe(sample);
  assert.deepEqual(results.map(r=>r.id),['gust','arc','squall']);
  assert(results.at(-1).hits>0);
  assert.deepEqual(T.digest(g),before);
  const bad=structuredClone(sample);bad.moves[0].wind=-2;
  assert.throws(()=>T.probe(bad));
});
const file=process.argv.slice(2).find(a=>!a.startsWith('--'));
if(file)test('external pack',()=>{
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  console.table(T.probe(data));
});
test('Replay reports input edges only on their recorded steps, including a late attack',()=>{
  const run=T.session(kit,531);
  const inputs=new Map([[0,1],[30,3],[103,2]]);
  for(let i=0;i<168;i++)T.tick(run,inputs.has(i)?{edges:[{slot:inputs.get(i)}]}:{});
  const p=T.open(T.finish(run));
  let i=0;
  while(p.advance()){
    assert.deepEqual((p.edges()||[]).map(e=>e.slot),inputs.has(i)?[inputs.get(i)]:[]);
    i++;
  }
  assert.equal(i,168);assert(p.matches());assert.equal(p.game.stats.finishers,0);
});
test('F8 can finish a full take before the next tick disarms the recorder',()=>{
  for(const [steps,count,full] of [[71999,23999,false],[72000,1,true],[1000,24000,true]])
    assert.equal(T.full({steps,commands:{length:count}}),full);
});
test('Both City 07 entry points load the same complete script set',()=>{
  const vm=require('node:vm');
  const pack=require('../Workbench/skills.cjs').bundle(path.join(__dirname,'..'));
  assert.match(pack.revision,/^[0-9a-f]{12}$/);
  const modules=[...pack.html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(modules.length,20);
  for(const part of modules)new vm.Script(part[1]);
  for(const id of ['board','lock','combo','trial','tuneBtn','editBtn','logBtn','capture','mark','annotate','pack','nodes','sync','pin','nodeInfo','presetKit','bindings','comboOptions','tuneKeys','tuneCards',
                   'fieldBtn','fieldPanel','fieldMap','fieldEnemy','fieldLoad','fieldPlace','fieldRemove','fieldClear','fieldRestore','fieldReturn'])
    assert(pack.html.includes('id="'+id+'"'),id);
});
console.log('Kinetics:',passed,'test cases passed.');
require('./practice.cjs');
require('./field-data-test.cjs');
require('./field-engine-test.cjs');
require('node:child_process').execFileSync(process.execPath,['--no-warnings',path.join(__dirname,'assembly.cjs')],
  {stdio:'inherit',windowsHide:true,timeout:60000});
// The old suite bootstraps only on a fresh global scope.
if(process.argv.includes('--all'))require('node:child_process').execFileSync(
  process.execPath,['--no-warnings',path.join(__dirname,'../tools/check.cjs')],
  {stdio:'inherit',windowsHide:true,timeout:60000});
