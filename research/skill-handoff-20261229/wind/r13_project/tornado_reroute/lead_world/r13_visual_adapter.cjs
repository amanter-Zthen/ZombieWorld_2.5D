'use strict';
/* Integration wrapper of the unchanged, approved-for-handoff R13 research
   art. This module does not register a production skill or change state. */
const {FlowPackets}=require('./flow_packets_r13.cjs');
const {Microflow}=require('../env/microflow.cjs');
function createR13Visual(A,{center,startWorldTick,seed=71,dir=1,style='glow'}={}){
 if(!A||typeof A.projected!=='function')throw Error('Arena projection required');
 if(!center||![center.x,center.y,center.z].every(Number.isFinite)||!Number.isInteger(startWorldTick)||!Number.isInteger(seed)||![1,-1].includes(dir))throw Error('finite real world center, accepted integer world tick, integer seed and direction +/-1 required');
 if(!['glow','authored','full','paletteOnly'].includes(style))throw Error('unknown original R13 material switch');
 const source=new FlowPackets(A,{center:{...center},start:0,stop:235,seed,dir});
 const micro=new Microflow(A,{center:{...center},start:0,stop:235,seed,dir});
 let last=-1,done=false;
 return {
  advance(state){
   if(!state||!Number.isInteger(state.tick))throw Error('actual integer worldTick required');
   const age=state.tick-startWorldTick;
   if(age<0)return;
   if(age<last)throw Error('seek requires a newly created visual and replay');
   if(done||age===last)return;
   let end=Math.min(age,360);
   for(let t=last+1;t<=end;t++){source.push(t);micro.push(t)}
   last=end;if(age>=360)done=true;
  },
  rows(state,{detail=true}={}){
   if(!state||!Number.isInteger(state.tick))throw Error('actual integer worldTick required');
   if(state.tick<startWorldTick||done)return [];
   if(state.tick-startWorldTick!==last)throw Error('advance before draw');
   return [...source.rows(state,{detail,style}),...(detail?micro.rows(state):[])];
  },
  get finished(){return done},get age(){return last},
  get anchor(){return {...center}},
  get stats(){return {...source.last}},
  get transfers(){return source.feedArrivals.map(r=>({...r,world:{...r.world},born:{...r.born}}))}
 };
}
module.exports={createR13Visual};
