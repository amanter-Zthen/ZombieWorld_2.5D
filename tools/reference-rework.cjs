// One open hold per accepted branch, motion brief or research topic.
// This tool never changes the game library, admission or the trial queue.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=path.resolve(__dirname,'../Coordination/References/rework.json');
function read(){
  const holds=JSON.parse(fs.readFileSync(file,'utf8'));
  assert(holds&&typeof holds==='object'&&!Array.isArray(holds),'Expected an open rework map');
  for(const [id,h] of Object.entries(holds)){
    assert(/^[a-z0-9][\w.-]*$/i.test(id)&&Number.isSafeInteger(h.revision)&&h.revision>=0&&
      /^[0-9a-f]{16}$/.test(h.signature)&&h.reason?.trim()&&!/[\r\n<>]|WorkspaceData|[A-Za-z]:[\\/]/i.test(h.reason),
      'Invalid reference hold '+id);
  }
  return holds;
}
function attach(A,holds=read()){
  const review=require('./reference-review.cjs');
  const areas=new Set(A.tierGuide.disciplines.map(d=>A.references.discipline(d.id)));
  const recipes=[...areas].flatMap(review.sectionCards).map(c=>c.recipe).filter(Boolean);
  A.referenceReview={holds,versions:Object.fromEntries(recipes.map(r=>[r.id,r.revision]))};
}
// A version edit alone cannot constitute a new analysis.
const signature=r=>require('./reference-review.cjs').stamp([r.fit,r.steps,r.features,r.check]);
function update(A,cards,op='sync',scope,id,reason,source={}){
  const holds={...A.referenceReview.holds};
  const rows=[...A.skillLibrary.abilities,...A.skillLibrary.combos];
  const recipes=new Map(cards.filter(c=>c.recipe).map(c=>[c.recipe.id,c.recipe]));
  const auto=op==='sync';
  if(!auto){
    assert(['begin','return','cancel'].includes(op)&&['branch','family','motion','topic'].includes(scope),
      'Use begin|return|cancel branch|family|motion|topic <ID> <reason>');
    assert(reason?.trim()&&!/[\r\n<>]|WorkspaceData|[A-Za-z]:[\\/]/i.test(reason),'Give a short public reason');
  }
  if(scope==='motion'||scope==='topic'){
    const review=require('./reference-review.cjs'),topic=scope==='topic';
    const index=topic&&(source.index||review.store());
    const r=topic?index.history.findLast(r=>r.area+'.'+r.key===id):
      Object.hasOwn(source.redraw||{},id)&&source.redraw[id];
    assert(r,'Unknown '+scope+' '+id);
    const revision=topic?r.revision:0,prior=holds[id];
    const fingerprint=review.stamp(topic?[r.note,r.result,r.limits,r.steps,r.features,r.sources]:[r.clips,r.principle,r.adaptation,r.check]);
    if(op==='begin'){
      assert(!prior,id+' is already withdrawn');
      holds[id]={revision,signature:fingerprint,reason};
    }else{
      assert(prior,id+' has no open hold');
      if(op==='cancel')assert(revision===prior.revision&&prior.signature===fingerprint,id+' changed, use return');
      else{
        if(topic)assert(revision>prior.revision&&index.current.some(m=>m.id===r.id),id+' needs a current reassessed finding');
        assert(prior.signature!==fingerprint,id+' needs a fresh analysis');
      }
      delete holds[id];
    }
    return holds;
  }
  const selected=rows.filter(r=>auto||(scope==='branch'?r.id===id:r.ownerId===id));
  assert(selected.length,'Unknown accepted '+scope+' '+id);
  for(const row of selected){
    const key=row.id,prior=holds[key],r=recipes.get(key);
    if(auto&&(!r||prior||!A.references.held(key,r.revision)))continue;
    if(op==='begin'||auto){
      assert(!prior,key+' is already withdrawn');
      assert(r,key+' needs a baseline recipe');
      holds[key]={revision:r.revision,signature:signature(r),reason:auto?A.references.held(key,r.revision):reason};
    }else{
      assert(prior,key+' has no open hold');
      assert(!A.references.pending(key),key+' still has a pending revision');
      assert(r&&r.revision===row.acceptedRevision,key+' needs a matching accepted branch revision');
      if(op==='cancel')assert(prior.revision===r.revision&&prior.signature===signature(r),key+' changed, use return');
      else{
        assert(prior.signature!==signature(r),key+' needs a fresh analysis of fit, steps, features or checks');
        assert(r.fit?.trim()&&r.steps?.length>1&&r.check?.trim(),key+' has an incomplete analysis');
        require('./reference-review.cjs').features(r.features);
      }
      delete holds[key];
    }
  }
  return holds;
}
function save(before,holds,destination=file){
  if(JSON.stringify(before)===JSON.stringify(holds))return;
  const tmp=destination+'.'+process.pid+'.part';
  fs.writeFileSync(tmp,JSON.stringify(holds,null,2)+'\n',{flag:'wx'});
  try{
    assert.deepEqual(JSON.parse(fs.readFileSync(destination,'utf8')),before,'Reopen the updated rework list');
    fs.renameSync(tmp,destination);
  }finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
}
function main([op,scope,id,...words]){
  const A=require('./guide.cjs').loadArena(),refs=require('./references.cjs');
  const {data,missing}=refs.dataset(A);
  if(op==='list')return console.log(JSON.stringify(data.holds,null,2));
  assert(op&&op!=='sync','Choose list, begin, return or cancel');
  if(op!=='begin')assert(!missing.length,missing.join('\n'));
  const before=A.referenceReview.holds;
  const holds=update(A,data.cards,op,scope,id,words.join(' '),data);
  save(before,holds);
  console.log(JSON.stringify({op,scope,id,reason:words.join(' '),withdrawn:Object.keys(holds)}));
  refs.main(['--write']);
}
module.exports={attach,update,save,read};
if(require.main===module)try{main(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}
