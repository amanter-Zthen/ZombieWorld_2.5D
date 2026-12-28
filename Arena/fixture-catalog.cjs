// Test-only page for experiments that edit or withhold admissions. Select
// dependencies before an edit so a removed decision can still be rehearsed.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const page=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
const registry='content/library/approved.js',performance='samples/performance.js';
const start=page.indexOf('content/art-library.js'),end=page.indexOf(performance);
assert(page.includes(registry)&&page.indexOf(registry)<start&&start<end);
const data={Arena:{}};
vm.runInNewContext(read(registry),data,{filename:registry,timeout:3000});
const sources=new Set(data.Arena.approvedSkills.flatMap(row=>[row.source,...row.extras])
  .map(name=>'samples/'+name+'.js'));
const scripts=page.filter((src,i)=>i<=start||i>=end||!src.startsWith('samples/')||sources.has(src));

function load(files,edit,damage,register){
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for(const file of files){
    if(file.startsWith('ui/'))break;
    if(file===performance)register?.(ctx.Arena);
    if(file==='core/trials.js')damage?.(ctx.Arena);
    vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
    if(file===registry)edit?.(ctx.Arena.approvedSkills);
  }
  return ctx.Arena;
}

module.exports={page,scripts,loadLive:()=>load(page),
  loadFixture:(edit,damage,register)=>load(scripts,edit,damage,register)};
