'use strict';
const {launch}=require('./engine.cjs'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const root=path.dirname(__dirname),dir=fs.mkdtempSync(path.join(os.tmpdir(),'city-lab-test-'));
const src=path.join(dir,'project'),store=path.join(dir,'data');
let e;
try{
  for(const f of ['Lab','TestRecords','Workbench/library','Play']){
    fs.mkdirSync(path.join(src,f),{recursive:true});
    for(const name of fs.readdirSync(path.join(root,f))){
      if(!/^(?:[a-z]+\.js|index\.html|catalog\.json|C07-.*-baseline(?:\.report)?\.json|临江街区\.html)$/.test(name))continue;
      fs.copyFileSync(path.join(root,f,name),path.join(src,f,name));
    }
  }
  fs.copyFileSync(path.join(root,'workspaces.json'),path.join(src,'workspaces.json'));
  e=launch(src,store);
  const list=e.library().project;
  assert(list.some(x=>x.id==='action'&&x.profile==='studio'));
  assert(list.some(x=>x.id==='story'&&x.requires.includes('Story/MapEngine/Atlas.json')));
  const ok=e.audit(true);
  assert.ok(ok.ok,ok.error);
  console.log('Initial checks',ok.checks,'build',ok.build.slice(0,12));
  const r=e.getRun(ok.baseline);
  assert.equal(e.verify(r.id).match,true);
  assert.throws(()=>e.source('missing'),/Build unavailable/);
  if(r.build!==ok.build){
    const portable=path.join(src,'Play','临江街区.html'),bytes=fs.readFileSync(portable);
    fs.appendFileSync(portable,'\n');
    assert.throws(()=>e.verify(r.id),/Baseline changed/);
    fs.writeFileSync(portable,bytes);
    assert.equal(e.verify(r.id).match,true);
  }
  assert.equal(e.audit(true).id,ok.id);
  assert.equal(e.stats().recent.length,1);
  const file=path.join(src,'Lab','figure.js'),original=fs.readFileSync(file,'utf8');
  fs.writeFileSync(file,'Broken @@@');
  assert.equal(e.audit(true).ok,false);
  assert.equal(e.live(),ok.build);
  assert.equal(e.source(ok.build)['figure.js'],original);
  fs.writeFileSync(file,original+'\n// fixture');
  const changed=e.audit(true);
  assert.ok(changed.ok);
  assert.equal(e.stats().parts.n,8);
  assert.deepEqual(changed.changes,['figure.js']);
  assert.throws(()=>e.revise({id:r.id,note:'',keep:false}));
  r.id='C07-20261223000000000-test';r.source='manual';r.note='history';r.retention='review';
  assert.ok(e.accept(r).match);e.accept(r);assert.equal(e.stats().data.n,2);
  e.revise({id:r.id,note:'pinned',keep:true});
  e.configure(r.config,ok.build);e.correct({id:'feel',note:'review',link:'',hidden:true});
  assert.throws(()=>e.correct({id:'feel',note:'',link:'file:///invalid',hidden:false}));
  e.close();e=launch(src,store);
  assert.equal(e.getRun(r.id).note,'pinned');assert.equal(e.stats().data.kept,2);
  assert.ok(e.verify(r.id).match);assert.equal(e.live(),changed.build);
  assert.equal(JSON.parse(e.config()).schema,'city-lab/1');
  assert.equal(e.library().refs.find(x=>x.id==='feel').edit.hidden,1);
  console.log('Verified persistence, immutable baseline, historical replay, registry corrections, deduplication and rejected changes.');
}finally{
  e?.close();
  if(path.dirname(dir)===path.resolve(os.tmpdir())&&path.basename(dir).startsWith('city-lab-test-'))fs.rmSync(dir,{recursive:true,force:true});
}
