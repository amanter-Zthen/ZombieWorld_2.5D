/* Isolated native Arena render instrumentation. No repo write, no game-state change. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {A,repo}=require('./native_fixture.cjs');
const TOKEN='__WindLab20261228DepthRows';
let current=null;
function replaceOne(source,needle,repl) {
 if(source.split(needle).length!==2)throw Error('Arena source guard failed: '+needle);
 return source.replace(needle,repl);
}
function install(){
 if(current)throw Error('native_depth_adapter already installed in this process');
 const prev={draw:A.draw,performance:A.performance,projected:A.projected};
 const vfile=path.join(repo,'Arena/core/view.js'),pfile=path.join(repo,'Arena/samples/performance.js');
 let view=fs.readFileSync(vfile,'utf8'),perf=fs.readFileSync(pfile,'utf8');
 view=replaceOne(view,'rows.sort((l, r) => l.depth - r.depth);',
 'for(const fxRow of (globalThis.'+TOKEN+'?.(s)||[])) { if(!Number.isFinite(fxRow.depth)||typeof fxRow.paint!=="function") throw Error("invalid WindLab row"); rows.push({fxRow,depth:fxRow.depth}); }\n    rows.sort((l, r) => l.depth - r.depth);');
 view=replaceOne(view,'for (const {prop, body, breakFront} of rows) {','for(const {prop,body,breakFront,fxRow} of rows){');
 view=replaceOne(view,'if (breakFront!==undefined) {','if(fxRow){ c.save(); try{ fxRow.paint(c); }finally{c.restore();} } else if (breakFront!==undefined) {');
 perf=replaceOne(perf,'A.performance = Object.freeze({draw,hand,grip,joints,frame});',
 'A.performance = Object.freeze({draw,hand,grip,joints,frame,body,projection});');
 let query,installedDraw,installedProjected;
 try {
  vm.runInThisContext(perf,{filename:pfile+'#WindLab-query-only'});
  query=A.performance;A.performance=prev.performance;
  vm.runInThisContext(view,{filename:vfile+'#WindLab-depth-only'});
  installedDraw=A.draw;installedProjected=A.projected;
 }catch(e){ Object.assign(A,prev); throw e; }
 function withRows(rows,draw){
  if(current!==handle)throw Error('adapter not installed');
  if(typeof rows!=='function'||typeof draw!=='function')throw Error('withRows requires two functions');
  const has=Object.hasOwn(globalThis,TOKEN),old=globalThis[TOKEN];globalThis[TOKEN]=rows;
  try{return draw()}finally{if(has)globalThis[TOKEN]=old;else delete globalThis[TOKEN]}
 }
 function project(v,offsetY=0){
  const q=A.projected(v);return {x:q.x,y:q.y-q.z+offsetY};
 }
 function sampleJoints(raw,q) {
  if(!q||!raw)throw Error('requires native sequence and player');
  const projected=A.projected(raw),pose=query.frame(projected,q),rig=query.body(pose);
  const toWorld=v=>{
   const x=raw.x+pose.dx*v[1]-pose.dy*v[0];
   const y=raw.y+.53*pose.dx*v[0]+(.53+.03*pose.native)*pose.dy*v[1];
   const z=(raw.z||0)+v[2],screen={x,y:y-(projected.z||0)-v[2]};
   const w={x,y,z},screenOffsetY=screen.y-project(w).y;
   return {...w,screen,screenOffsetY};
  };
  return {head:toWorld(rig.head),chest:toWorld(rig.chest),pelvis:toWorld(rig.pelvis),
   rh:toWorld(rig.rh.end),lh:toWorld(rig.lh.end),re:toWorld(rig.rh.mid),le:toWorld(rig.lh.mid),
   rf:toWorld(rig.rf.end),lf:toWorld(rig.lf.end)};
 }
 function sampleGrip(raw,q,side=1){
  const J=sampleJoints(raw,q),palm=side<0?J.lh:J.rh,elbow=side<0?J.le:J.re;
  return {...palm,palm,elbow,head:J.head,chest:J.chest,side:side<0?-1:1};
 }
 function dispose(){
  if(current!==handle)throw Error('adapter already disposed');
  if(A.draw!==installedDraw||A.projected!==installedProjected||A.performance!==prev.performance)
   throw Error('native render interface was changed after install; refusing silent overwrite');
  Object.assign(A,prev);current=null;
 }
 const handle={withRows,sampleGrip,sampleJoints,project,dispose,originalDraw:prev.draw};
 current=handle;return handle;
}
module.exports={install};
