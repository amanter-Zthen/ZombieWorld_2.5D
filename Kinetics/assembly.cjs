/* Standalone integration and negative tests for skill packs and project files.
   The host test uses an in-memory request handler. No ports or sessions. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const disk=require('../tools/skills.cjs'),root=path.dirname(__dirname);
const sources=disk.scan(root,false),installed=disk.verify(sources);
const K=BodyKit,A=BodyAssembly,L=SkillLibrary,T=BodyTape;
// Synthetic probes exercise the full extension path even with an empty shared directory.
function fixture(a){
  return {schema:'skill-pack/2',id:a,version:'1.0.0',name:a,kind:a==='alpha'?'element':'body',summary:'Probe',
    actions:[{id:'open',pose:'punch',keys:[{at:1.2,turn:.2}]},{id:'spin',pose:'sweep'},{id:'end',pose:'uppercut'}],
    effects:[0,1,2,3].map(i=>({id:'v'+i,type:'ring',on:'active',color:'#77ffe3',life:11,size:52})),
    moves:[{id:a+'_palm',name:'palm',from:'punch',action:'open',fx:['v0'],weight:100,push:22},
      {id:a+'_spin',name:'spin',from:'sweep',action:'spin',fx:['v3']},
      {id:a+'_up',name:'up',from:'uppercut',action:'end',fx:['v1','v2']}],
    routes:[{id:a+'_circle',path:['dash','attack',a],move:a+'_spin'},
      {id:a+'_up',path:['dash','jump',a],move:a+'_up',air:true}]};
}
const clone=structuredClone,files=p=>[{path:'Packs/Case/'+p.id+'.json',text:JSON.stringify(p)}];
const rows=['alpha','beta'].map(id=>readNode(fixture(id))),byId=id=>rows.find(r=>r.data.id===id);
const synthetic=L.prepare(rows);
let passed=0;
async function test(label,run){
  try{await run();passed++}catch(e){console.error('FAILED: '+label);throw e}
}
function readNode(p){
  const [r]=L.parse(files(p));if(r.error)throw Error(r.error);return r;
}
function reject(p,rx){assert.throws(()=>L.prepare([readNode(p)]),rx)}
async function main(){
  const alpha=byId('alpha'),beta=byId('beta'),a=alpha.data,b=beta.data;
  await test('An empty extension tree plays, records and pins the built-in kit',async()=>{
    const empty=disk.verify([]),kit=empty.catalog.defaults();
    assert.equal(empty.catalog,K);assert.equal(empty.deck,null);assert.deepEqual(empty.results,[]);
    assert.deepEqual(kit.slots,['dash','attack','jump']);
    const run=T.session(kit,713,null,empty.deck);
    for(let t=0;t<220;t++)T.tick(run,t<36&&t%12===0?{edges:[{slot:[1,3,2][t/12]}]}:{});
    assert(run.game.stats.hits&&run.game.stats.finishers);assert(T.verify(T.finish(run)));
    const saved=await L.pin({entries:[],blobs:{}},[],kit,'basic');
    assert(!L.archivedTrial(saved.entries[0]));
    assert.deepEqual((await L.restore(saved.entries[0],saved.blobs)).kit,kit);
  });
  await test('Only exact retired shared content is excluded from quick presets',()=>{
    const file={path:'Packs/Test/fixture.json',sha256:'9c0232893895b8e0a289bb90cbb70c6b04f8918b49b7ca961455604de6512bbb'};
    const archived=(...files)=>L.archivedTrial({body:{files}});
    assert(archived(file));
    assert(!archived({...file,path:'Local/fixture.json'}));
    assert(!archived({...file,sha256:'f'.repeat(64)}));
    assert(!archived(file,{...file,sha256:'f'.repeat(64)}));
  });
  await test('Every registered PR file compiles in the aggregate and exercises every route',()=>{
    assert.equal(installed.results.length,installed.rows.reduce((n,r)=>n+r.data.moves.filter(m=>m.weight!=null).length+r.data.routes.length,0));
    assert(synthetic.results.some(r=>r.route&&r.hits>0));
    assert.equal(A.compile(A.setOf(rows.map(r=>r.data).reverse())).revision,synthetic.catalog.revision);
    assert.equal(synthetic.catalog.routes.rising,K.routes.rising);
  });
  await test('Folder and line endings do not change identity',()=>{
    const [other]=L.parse([{path:'Packs/Test/alpha.json',text:JSON.stringify(a,null,3).replaceAll('\n','\r\n')}]);
    assert.equal(alpha.key,other.key);
    assert.equal(L.status(other,[alpha]),'可替换');
    assert(L.parse([files(a)[0],{path:alpha.path,text:alpha.key}]).every(x=>x.error));
    assert(L.parse([{path:'Packs/bad.json',text:'{'}])[0].error);
  });
  for(const [key,edit,rx] of [
    ['incompatible data',p=>p.moves[0].damage=40,/damage/],
    ['unknown pose',p=>p.actions[0].pose='undefined',/姿态/],
    ['missing slot',p=>p.moves[0].action='missing',/动作槽/],
    ['missing effect',p=>p.moves[0].fx=['no'],/特效槽/],
    ['invalid cue',p=>p.effects[0].on='blink',/触发点/],
    ['invalid key',p=>p.actions[0].keys=[{at:3,rh:[1,2,3]}],/帧位/],
    ['unbound move',p=>delete p.moves[0].weight,/没有权重/],
    ['two jumps',p=>p.routes[1].path=['jump','jump','alpha'],/重复跳跃/],
    ['bad aerial flag',p=>p.routes[1].air=false,/空中要求/],
    ['duplicate slot',p=>p.actions.push(p.actions[0]),/重复/],
    ['undeclared reference',p=>p.routes[0].path=['dash','beta','alpha'],/声明依赖/],
    ['unreachable embedded route',p=>p.routes.push({id:'nested',path:['attack','alpha','dash','attack','alpha'],move:p.moves[1].id},
     {id:'short',path:['attack','alpha'],move:p.moves[1].id}),/冲突/],
    ['malformed pixel source',p=>p.actions[0].pixels={artist:'test',palette:['#113355'],frames:[{at:0,rows:['8']},{at:1,rows:['0']}]},/画布/]
  ])await test(key,()=>{const p=clone(a);edit(p);reject(p,rx)});
  await test('Suffix conflicts resolve to the longer matching sequence',()=>{
    const p=clone(a);p.routes.push({id:'tail',path:['attack','alpha'],move:p.moves[1].id});
    const cat=A.compile(p),cfg=cat.equip(cat.defaults(),3,p.id),g=BodySim.create({catalog:cat,kit:cfg});
    BodySim.step(g,{edges:[1,2,3].map(slot=>({slot}))});
    assert.equal(g.events.find(e=>e.type==='commit').route,'alpha_circle');
    assert.equal(T.probe(p).length,4);
  });
  await test('Explicit dependency graph, missing and ambiguous versions, cycles and safe unload',()=>{
    const p=clone(a);p.requires=['beta'];p.routes[0].path=['dash','beta','alpha'];const child=readNode(p);
    assert.throws(()=>L.graph([],[],child),/缺少依赖/);
    assert.throws(()=>L.graph([],[beta,beta],child),/先选择/);
    const next=L.graph([],[child,beta],child);assert.equal(next.length,2);
    assert(L.prepare(next).results.some(x=>x.route==='alpha_circle'));
    assert.throws(()=>L.graph(next,[],beta,true),/卸下/);
    const q=clone(b);q.requires=['alpha'];q.routes[0].path=['attack','alpha','beta'];
    assert.throws(()=>A.setOf([q,p]),/循环依赖/);
  });
  await test('Weights and an empty slot migrate without disturbing the previous runtime',()=>{
    const before=K.change(K.defaults(),'dash',{weights:{rush:0,slide:100}}),cat=synthetic.catalog;
    const cfg=A.migrate(cat,before,['dash','jump','alpha']);
    const out=A.migrate(K,cfg);
    assert.deepEqual(out.slots,['dash','jump',null]);assert.deepEqual(before.groups.dash,out.groups.dash);
    const run=T.session(cfg,42,null,synthetic.deck),prev=T.digest(run.game);
    assert.throws(()=>L.prepare([alpha,alpha]));assert.deepEqual(T.digest(run.game),prev);
    T.tick(run,{edges:[{slot:1},{slot:2},{slot:3}]});
    for(let i=0;i<140;i++)T.tick(run);
    assert.equal(run.game.stats.finishers,1);assert.equal(run.game.stats.damage,0);
    const rec=clone(T.finish(run));assert(T.verify(rec));
    rec.pack.packs[0].effects[0].size++;assert.throws(()=>T.verify(rec),/版本/);
  });
  await test('Ground offsets leave the airborne track intact. Pixel authorship is explicit',()=>{
    require('./poses.js');
    const pose=MannequinPoses.sampleBody,p={x:0,y:0,fx:1,fy:0,walk:0,cycle:0,land:0,z:0,vz:0,air:false};
    const act={id:'punch',wind:5,active:13,age:8,duration:32},anim=a.actions[0];
    assert.notDeepEqual(pose(p,act,0).q,pose(p,{...act,animation:anim},0).q);
    p.air=true;p.z=26;
    assert.deepEqual(pose(p,act,0).q,pose(p,{...act,animation:anim},0).q);
    assert.equal(L.source({keys:[{at:1,turn:0}]}),'复用素体');
    assert.equal(L.source(anim),'地面新姿势');
    const alt=clone(a);alt.actions[0].pixels={artist:'Fixture',palette:['#123456'],frames:[{at:0,rows:['1']},{at:1,rows:['1']}]};
    A.compile(alt);assert.equal(L.source(alt.actions[0]),'作者像素帧');
  });
  await test('Per-move review follows content, not metadata',()=>{
    const p=clone(a);p.summary='updated';
    assert.equal(L.difference(p,p.moves[0],a),'沿用招式');
    p.actions[0].keys[0].turn+=.1;
    assert.equal(L.difference(p,p.moves[0],a),'招式改动');
    assert.equal(L.difference(p,p.moves[1],a),'沿用招式');
    p.effects[3].size++;assert.equal(L.difference(p,p.moves[1],a),'招式改动');
  });
  await test('Two builds share unchanged blobs and restore without source files',async()=>{
    const kit=synthetic.catalog.equip(synthetic.catalog.defaults(),3,'alpha'),empty={entries:[],blobs:{}};
    let saved=await L.pin(empty,rows,kit,'first',{focus:true});
    const old=saved.entries[0];saved=await L.pin(saved,rows,kit,'rename',{focus:true});
    assert.equal(saved.entries.length,1);
    const p=clone(a);p.moves[0].push++;const edited=rows.map(r=>r===alpha?readNode(p):r);
    saved=await L.pin(saved,edited,kit,'second');
    assert.equal(Object.keys(saved.blobs).length,rows.length+1);
    const one=await L.restore(old,saved.blobs),two=await L.restore(saved.entries[0],saved.blobs);
    assert.equal(one.practice.focus,true);assert.deepEqual(one.kit.slots,kit.slots);
    assert.equal(one.catalog.moves.alpha_palm.push+1,two.catalog.moves.alpha_palm.push);
    assert.deepEqual((await L.restore(old,{},rows)).kit,kit);
    await assert.rejects(()=>L.restore(old,{},edited),/缺少匹配/);
    assert.equal(Object.keys(L.forget(saved,old.key).blobs).length,rows.length);
  });
  await test('Shared slot edits flow to consumers only after an explicit preview',async()=>{
    const asset={schema:'action-slot/1',id:'turn',name:'Turn',version:'1.0.0',value:{pose:'sweep'}};
    const fx={schema:'effect-slot/1',id:'flash',name:'Flash',version:'1.0.0',value:{...a.effects[3]}};
    delete fx.value.id;
    const linked=p=>{
      const next=clone(p);
      next.actions[1]={id:'spin',ref:'turn'};next.effects[3]={id:'v3',ref:'flash'};return next;
    };
    const input=[a,b].map(p=>files(linked(p))[0]).concat(files(asset),files(fx));
    const first=disk.verify(input);
    assert.equal(first.rows.length,2);
    const draft=clone(asset);draft.value.keys=[{at:1,turn:.23}];
    const extra={path:'Local/Actions/turn.json',text:JSON.stringify(draft)};
    const next=disk.verify([...input,extra],true);
    for(const id of ['alpha_spin','beta_spin']){
      assert.equal(first.catalog.moves[id].animation.keys,undefined);
      assert.equal(next.catalog.moves[id].animation.keys[0].turn,.23);
    }
    assert.throws(()=>disk.verify(input.slice(0,-1)),/flash/);
    assert.throws(()=>L.prepare([first.rows[0],next.rows[1]]),/多个版本/);
    const launch=first.catalog.normalize(first.catalog.defaults());
    let history=await L.pin({entries:[],blobs:{}},first.rows,launch,'first');
    history=await L.pin(history,next.rows,launch,'next');
    assert.equal(Object.keys(history.blobs).length,5);
    assert.equal((await L.restore(history.entries[1],history.blobs)).catalog.revision,first.catalog.revision);
    assert.equal((await L.restore(history.entries[0],history.blobs)).catalog.revision,next.catalog.revision);
  });
  await test('A local overlay stays separate from the shared source and is read afresh',()=>{
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'city-skills-'));
    const file=path.join(tmp,'Skills/Local/Body/Test/alpha.json');
    try{
      fs.mkdirSync(path.dirname(file),{recursive:true});
      fs.writeFileSync(file,alpha.key,{flag:'wx'});
      assert.equal(disk.scan(tmp,false).length,0);
      const first=disk.scan(tmp);
      assert.equal(disk.verify(first,true).results.length,3);
      fs.writeFileSync(file,'{');
      assert.throws(()=>disk.verify(disk.scan(tmp),true),/alpha.json/);
      assert.notEqual(first[0].text,disk.scan(tmp)[0].text);
      assert.equal(fs.readdirSync(path.dirname(file)).length,1);
    }finally{
      if(fs.existsSync(file))fs.unlinkSync(file);
      for(const dir of ['Skills/Local/Body/Test','Skills/Local/Body','Skills/Local','Skills','']){
        const p=path.join(tmp,dir);if(fs.existsSync(p))fs.rmdirSync(p);
      }
    }
  });
  await test('Standalone and embedded routes read the same files without launching a service',host);
  console.log('Skill assembly:',passed,'cases passed,',installed.rows.length,'project files.');
}
function host(){
  const desktop=require('./desktop.cjs');
  let idle=0;
  const handler=desktop.handler(ms=>idle=ms),headers={host:'127.0.0.1:47632'};
  function get(url,extra={},method='GET'){
    const result={};
    handler({url,headers:{...headers,...extra},method},
      {writeHead(status,h){result.status=status;result.headers=h},end(body){result.body=body}});
    return result;
  }
  const home=get('/');
  assert.equal(home.status,200);
  const token={'x-city':home.body.match(/name="skill-local" content="([^"]+)"/)[1]};
  assert(home.body.includes('id="studioPanel" hidden'));
  assert.equal(get('/api/skill-files').status,403);
  assert.equal(get('/api/skill-files',token,'POST').status,405);
  assert.equal(get('/api/skill-files',{...token,origin:'https://example.com'}).status,403);
  assert.equal(get('/api/skill-files',{...token,host:'example.com'}).status,403);
  const files=get('/api/skill-files',token);
  assert.equal(files.status,200);assert.deepEqual(JSON.parse(files.body),disk.scan(root));
  assert.equal(get('/api/skill-files',{...token,'if-none-match':files.headers.ETag}).status,304);
  const field='/api/field-files';
  assert.equal(get(field).status,403);
  assert.equal(get(field,token,'POST').status,405);
  const scenes=get(field,token);
  assert.equal(scenes.status,200);assert.deepEqual(JSON.parse(scenes.body),require('./field-files.cjs').scan(root));
  assert.equal(get(field,{...token,'if-none-match':scenes.headers.ETag}).status,304);
  assert.equal(get('/api/detach',token).status,200);assert.equal(idle,2500);
  assert.equal(get('/api/skill-files',token).status,403);
  assert.equal(get(field,token).status,403);
  const bundle=require('./runtime.cjs').bundle(root);
  for(const m of bundle.html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
  assert.equal(require('../Workbench/skills.cjs').bundle(root).revision,bundle.revision);
}
main().catch(err=>{console.error(err);process.exitCode=1});
