// Run with node tools/motion-use-test.cjs. Trusted local scripts, no DOM or host.
'use strict';
const {ok,equal,deepEqual,throws}=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {loadArena}=require('./guide.cjs');
const {inventory,format}=require('./motion-use.cjs');
const A=loadArena(),lib=A.skillLibrary,root=path.dirname(__dirname);
const snapshot=()=>JSON.stringify([A.catalog,A.artLibrary,A.arts,lib.abilities,lib.combos,A.trials.list()]);
const builders=()=>Object.values(A.arts).flatMap(a=>[a.poses,a.trialPoses,...(a.variantPoses||[])]);
const original=snapshot(),initialBuilders=builders();
const hooks=[A.motionSample,A.nativePose,A.performance.frame];
const rows=inventory(A),records=new Map(rows.map(r=>[r.id,r]));
deepEqual(inventory(A),rows);
equal(snapshot(),original);
deepEqual(builders(),initialBuilders);
deepEqual([A.motionSample,A.nativePose,A.performance.frame],hooks);

// The independent source of truth is what can be selected on the street.
// Check all projected singles and combos, including the two finisher aliases.
const families=status=>rows.filter(r=>r.status===status&&r.parent===r.id).map(r=>r.id);
const pending=A.trials.list().filter(group=>!group.revision);
const approved=[...lib.abilities,...lib.combos];
deepEqual(families('approved'),Array.from(A.artLibrary,r=>r.id));
deepEqual(families('pending'),Array.from(pending,g=>g.id));
equal(records.size,rows.length);
const expected=[
  ...approved.map(r=>[r.id,r.ownerId,'approved',r.path??[r.id]]),
  ...pending.flatMap(g=>g.branches.map(r=>[r.id,g.id,'pending',r.path]))
];
equal(expected.length,rows.length);
const catalog=new Map(A.catalog.motions.map(m=>[m.code,m.role]));
for(const [id,parent,status,keys] of expected){
  const r=records.get(id);
  ok(r,id+' has no audit record');
  equal(r.status,status,id);
  equal(r.parent,parent,id);
  equal(records.get(parent).status,status,id);
  deepEqual(r.path,[...keys],id);
  ok(['native','authored','variant','mixed'].includes(r.mode),id);
  for(const file of [r.source,r.poseSource]){
    ok(/^Arena\/samples\/[a-z][a-z0-9_-]*\.js$/.test(file),file);
    ok(fs.statSync(path.join(root,file)).isFile(),file);
  }
  ok(r.layers.length>0&&r.start<=r.join&&r.release<=r.end,id);
  deepEqual(r.roles,r.slots.map(code=>catalog.get(code)),id);
  deepEqual([...r.directSlots,...r.comparisonSlots].sort(),r.slots,id);
  deepEqual([...new Set(r.slotUses.map(u=>u.code))].sort(),r.slots,id);
  for(const u of r.slotUses){
    ok(catalog.has(u.code)&&catalog.get(u.code)===u.role&&u.count>0,id);
    const direct=['nativePose','sampleBody'].includes(u.reason);
    equal(u.kind,direct?'direct':'comparison',id);
    if(direct)ok(r.directSlots.includes(u.code),id);
  }
  for(const code of r.directSlots)ok(r.slotUses.some(u=>u.code===code&&u.kind==='direct'),id);
  equal(r.hitGroups.reduce((sum,g)=>sum+g.count,0),r.zoneCount,id);
  ok(r.hitGroups.every(g=>Number.isInteger(g.at)&&g.until>=g.at),id);
  const art=A.arts[r.studyId];
  deepEqual(r.variantIndices,Object.keys(art?.variantPoses??[]).map(Number),id);
  equal(r.variants,r.variantIndices.length,id);
  if(art)ok(r.poseKeys.base>1,id);
}

const get=id=>records.get(id);
for(const [id,study,source,start] of [['quake','falling','dive',60],['windpunch','drive','punch',32]]){
  equal(get(id).studyId,study);
  equal(get(id).source,'Arena/samples/'+source+'.js');
  equal(get(id).poseSource,'Arena/samples/performance.js');
  equal(get(id).start,start);
  equal(get(id).slots.length,1);
}
deepEqual(get('orb').slots,[]);
deepEqual(get('pulse').imports,['thunderseed']);
if(get('sunfall'))deepEqual(get('sunfall').imports,['kiln','emberwheel','geyser']);
deepEqual(get('tidecall').directSlots,['M-0005']);
equal(get('tidecall').slotUses.find(u=>u.reason==='sampleBody').count,2);
ok(get('tide').trialPose);
deepEqual(get('cinderstrike').directSlots,['M-0008']);
deepEqual(get('cinderdash').directSlots,['M-0004']);
deepEqual(get('wake').directSlots,['M-0006']);
if(get('heartwood')){
  deepEqual(get('heartwood').directSlots,[]);
  deepEqual(get('heartwood').comparisonSlots,['M-0006']);
}
deepEqual(get('metalstrike').directSlots,[]);
equal(get('metalform').state,'saber');
equal(get('emberstock').state,'emberStock');
for(const [id,indices] of Object.entries({
  metalform:[3],metalstrike:[0,1,2],windstepbase:[1],vault:[0,1,2,3],updraft:[0],emberstock:[0,1]
}))deepEqual(get(id).variantIndices,indices,id);
equal(get('reed').variants,0);
equal(get('reed').zoneVariants,23);
deepEqual(get('updraft').directSlots,['M-0009']);
const vault=get('vault');
equal(vault.mode,'variant');
equal(vault.strideCount,4);
equal(vault.zoneCount,8);
equal(vault.hitGroups.length,7);
deepEqual(vault.hitGroups.map(g=>[g.at,g.until,g.count]),[
  [39,48,2],[64,67,1],[84,88,1],[105,108,1],[126,129,1],[139,142,1],[164,168,1]
]);
deepEqual(vault.directSlots,[]);
deepEqual(vault.comparisonSlots,['M-0004','M-0006','M-0007','M-0009','M-0011']);
deepEqual(vault.hitGroups.map(g=>g.variants),structuredClone(A.vaultMotion.inspect().map(b=>b.variants)));
ok(vault.hitGroups.flatMap(g=>g.variants).some(v=>v.kind==='left-hook'&&v.slot===null));
deepEqual([vault.join,vault.contact,vault.release,vault.end],[38,39,171,223]);

// Fault injection uses detached views. Keep the actual skill and build intact.
throws(()=>inventory({...A,artLibrary:A.artLibrary.filter(r=>r.id!=='drive')}),/Unowned approved branch/);
if(pending.length) throws(()=>inventory({...A,trials:{...A.trials,list:()=>pending.slice(1)}}),
  /Missing playable branch/);
const damaged=(id,patch)=>({...A,arts:{...A.arts,[id]:{...A.arts[id],...patch}}});
throws(()=>inventory(damaged('metalform',{variantPoses:[]})),/metalform pose builders/);
throws(()=>inventory(damaged('vault',{source:'Arena/samples/punch.js'})),/vault source mismatch/);
throws(()=>inventory({...A,vaultMotion:{inspect:()=>[]}}),/Missing vault contact records/);
throws(()=>inventory({...A,catalog:{...A.catalog,motions:A.catalog.motions.filter(m=>m.code!=='M-0006')}}),
  /unknown slot M-0006/);
equal(snapshot(),original);

const cli=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'motion-use.cjs'),...args],
  {encoding:'utf8',timeout:30000,windowsHide:true});
deepEqual(JSON.parse(cli('--json')),rows);
equal(cli('vault').trim(),format([vault]));
deepEqual(JSON.parse(cli('approved','M-0006','--json')).map(r=>r.id),
  rows.filter(r=>r.status==='approved'&&r.slots.includes('M-0006')).map(r=>r.id));
console.log('Motion usage verified across '+rows.length+' playable entries and '+
  (families('approved').length+families('pending').length)+' families.');
