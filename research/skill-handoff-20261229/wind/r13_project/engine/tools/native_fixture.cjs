/* Read-only host for character and stage. Produces no files when required. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createCanvas}=require('@napi-rs/canvas');
const repo=process.env.ZOMBIEWORLD || path.resolve(__dirname,'../../../ZombieWorld_2.5D');
const index=fs.readFileSync(path.join(repo,'Arena/index.html'),'utf8');
const scripts=[...index.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(s=>!s.startsWith('ui/'));
for(const s of scripts) require(path.resolve(repo,'Arena',s));
const A=globalThis.Arena;
function canvas(w=800,h=450){
 const c=createCanvas(w,h); c.ownerDocument={createElement(tag){if(tag!=='canvas')throw Error('unexpected '+tag);return canvas(800,450)}};return c;
}
function cut(id){return A.sequence.cut(id,{focus:false,window:72})}
const stockWind=A.wind,stockDirection=A.direction;
function engineDraw(screen,cut,t,opts={}){
 const state=opts.state||cut.frames[t]; const id=state.sequence?.id;
 const old=A.direction.read(id),base=opts.baseline||'all';
 try {
  if(base!=='all' && old)A.direction.apply(id,{effects:base==='body'?[]:base.split(',')});
  if(opts.getWind)A.wind=opts.getWind(stockWind);
  if(opts.getDirection)A.direction=opts.getDirection(stockDirection);
  A.draw(screen,{state,config:opts.config||cut.config,reviewId:id});
 } finally {
  A.wind=stockWind;A.direction=stockDirection;if(old)A.direction.apply(id,old);
 }
 return screen;
}
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
module.exports={repo,scripts,A,canvas,cut,engineDraw,stockWind,stockDirection,sha};
