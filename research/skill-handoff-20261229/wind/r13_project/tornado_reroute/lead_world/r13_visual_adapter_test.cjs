'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const {A,canvas,sha}=require('../../engine/tools/native_fixture.cjs'),{install}=require('../../engine/tools/native_depth_adapter.cjs'),{FlowPackets}=require('./flow_packets_r13.cjs'),{Microflow}=require('../env/microflow.cjs'),{createR13Visual}=require('./r13_visual_adapter.cjs');
let ad=install(),report=[];
for(let offset of [0,37,107]){
 let g=A.create({seed:7,mapId:'city-07',config:{mode:'free',guided:true,tier:4,focus:false,slots:['dash','orb','jump']}});for(let t of [...g.state.targets])g.remove(t.id);for(let t=0;t<offset;t++)g.step();let center={x:430,y:232,z:0},F=new FlowPackets(A),M=new Microflow(A,{center,start:0,stop:235,seed:71,dir:1}),W=createR13Visual(A,{center,startWorldTick:g.state.tick}),checks=[];
 for(let age=0;age<=360;age++){
  let s=g.state,h=sha(JSON.stringify(s));F.push(age);M.push(age);W.advance(s);W.advance(s);
  if([0,25,50,95,150,234,260,300,330,360].includes(age)){
   let a=canvas(),b=canvas(),old=[...F.rows(s,{detail:true}),...M.rows(s)],r=W.rows(s);
   ad.withRows(()=>old,()=>A.draw(a,g));ad.withRows(()=>r,()=>A.draw(b,g));
   let A1=sha(a.getContext('2d').getImageData(0,0,800,450).data),B=sha(b.getContext('2d').getImageData(0,0,800,450).data);assert.equal(A1,B);assert.equal(sha(JSON.stringify(s)),h);
   checks.push({age,actualWorldTick:s.tick,rgba:A1,rows:r.length})
  }g.step()
 }
 assert.ok(W.finished);assert.deepEqual(W.transfers,F.feedArrivals);report.push({offset,checks,transfers:W.transfers.length});
}
ad.dispose();fs.writeFileSync(path.resolve(process.argv[2]),JSON.stringify({status:'passed',actualNativeCanvases:30,report},null,2));console.log('original R13 offset adapter 30 actual RGBA exact');
