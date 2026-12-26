// node Arena/live-vfx-test.cjs — normal slot casts, in-memory Canvas calls only.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const index=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,src] of index.matchAll(/<script src="([^"]+)"/g)){
  if(src.startsWith('ui/'))break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena;
function cast(id,x,y,dx,dy,targets=[]){
  const slots=id.startsWith('tide')?['tidecall','dash','jump']:['thunderseed','dash','thunderfall'];
  const game=A.create({mapId:'open-lane',config:{mode:'free',guided:true,tier:5,focus:false,slots}});
  for(const target of game.state.targets.slice())assert(game.remove(target.id));
  Object.assign(game.state.player,{x,y});
  for(const point of targets)assert(game.place(...point));
  game.move(dx,dy);
  const keys=id==='tide'||id==='thunder'?[0,1,2]:[slots.indexOf(id)];
  for(const slot of keys)assert(game.press(slot));
  game.move(-dx,-dy);
  return game;
}
function at(game,t){
  const s=game.state;
  for(let i=0;i<t+75 && (s.sequence?.t??-1)<t;i++)game.step();
  assert.equal(s.sequence?.t,t);
  assert.equal(s.sequence.live,true);
  return s;
}
function draw(s,layer){
  const ops=[],stack=[],before=JSON.stringify(s);
  const c=new Proxy({globalAlpha:1},{
    get(o,k){
      if(k in o)return o[k];
      return (...args)=>{
        for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),String(k));
        if(k==='save')stack.push(o.globalAlpha);
        if(k==='restore'){assert(stack.length);o.globalAlpha=stack.pop();}
        if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};
        if(['fillRect','translate','moveTo','lineTo','ellipse','rotate'].includes(k))ops.push([k,...args]);
      };
    }
  });
  for(const front of [false,true]){
    if(layer)A.arts[s.sequence.id].draw(c,s.player,s,front,key=>key===layer);
    else A.direction.studyPass(c,s.player,s,front);
  }
  assert.equal(stack.length,0);
  assert.equal(JSON.stringify(s),before);
  assert(!ops.some(([op])=>op==='rotate'),'the stage must stay upright');
  return ops;
}
const near=(ops,name,x,y,r=1e-6)=>ops.some(([op,a,b])=>op===name && Math.hypot(a-x,b-y)<r);
const wet=(ops,x,y,r=7)=>near(ops,'fillRect',x,y,r);

// The shot starts at the right fist in the actual projected pose, even
// when that arm changes depth order. Its tip respects the northern barrier.
for(const [x,y,dx,dy] of [[236,145,1,0],[600,230,-1,0],[262,180,.6,.8],[398,270,0,-1]]){
  const s=at(cast('thunderseed',x,y,dx,dy),59),q=s.sequence;
  assert.deepEqual([q.dx,q.dy],[dx,dy]);
  const hand=A.performance.hand(s.player,q),fx=draw(s,'shuttle');
  const u=hand.x+3*dx,v=hand.y+3*dy,a=q.endX-u,b=q.endY-21-v,d=Math.hypot(a,b);
  assert(near(fx,'translate',u+12*a/d,v+12*b/d),'first spill from the projected fist');
  assert(near(fx,'translate',q.endX,q.endY-21),'bolt tip');
  if(x===236)assert(q.endX<360 && q.endX>358,'clipped by the barrier');
  assert.equal(draw(s,'burst').length,0);
  assert(draw(s).length>50);
}
{
  const g=cast('thunderseed',598,235,-1,0,[[345,280],[514,235]]),s=at(g,61);
  const [bystander,target]=s.targets;
  assert.equal(s.sequence.targetId,target.id);
  const fx=draw(s,'burst');
  assert(near(fx,'moveTo',target.x,target.y-target.z-20,30));
  assert(!near(fx,'moveTo',bystander.x,bystander.y,50));
  assert(g.remove(target.id));
  assert.equal(draw(s,'burst').length,0,'no transfer to a bystander');
}

// The actor and struck target travel independently of the planted channel.
{
  const g=cast('thunder',600,234,-1,0,[[690,380],[505,234]]),s=at(g,104);
  const {x,y,targetId}=s.sequence.strikes[0],start=s.player.x;
  assert.equal(targetId,s.targets[1].id);
  assert(near(draw(s,'lance'),'translate',x,y));
  at(g,120);
  assert(s.player.x<start && s.targets[1].x<x);
  assert(near(draw(s,'lance'),'translate',x,y),'K5 foot moved with the actor');
  assert.deepEqual(draw(s),draw(s));
}
{
  const g=cast('thunder',78,234,-1,0),s=at(g,104);
  const foot=draw(s,'lance').find(([op])=>op==='translate');
  at(g,126);
  assert(s.sequence.corrections.length && !s.sequence.confirmedTargets.length);
  assert(near(draw(s,'lance'),...foot),'later collision displaced an old bolt');
}
{
  const g=cast('thunderfall',344,289,0,-1),s=at(g,18);
  // First K4 foot is 54 behind and 19 to the far side of the launch line.
  assert(near(draw(s,'lance'),'translate',325,343));
  at(g,25);
  assert(near(draw(s,'lance'),'translate',325,343));
  assert(draw(s).length>100);
}

// The low single passes its owner. Impact water follows the real contact
// clock and position, while an empty lane retains only the travelling water.
{
  const s=at(cast('tidecall',616,240,-1,0,[[700,337],[558,240]]),70),q=s.sequence;
  assert(q.impactAt<70 && q.targetId===s.targets[1].id);
  assert(wet(draw(s,'tide-bind'),q.impactX,q.impactY));
  const miss=at(cast('tidecall',616,240,-1,0,[[700,337]]),90);
  assert.equal(draw(miss,'tide-bind').length,0);
  const fx=draw(miss,'tide-current');
  assert(wet(fx,616-A.arts.tidecall.frontAt(90)+18,232,18));
  assert(!wet(fx,miss.player.x,miss.player.y,25));
  const later=structuredClone(miss);
  later.sequence.worldTick+=12000;
  assert.deepEqual(draw(later),draw(miss),'a late start must keep cast-relative water time');
}
assert.equal(A.arts.tidecall.frontAt(80),132);
assert(A.arts.tide.frontAt(130)>A.arts.tide.frontAt(113));
for(const [x,y,dx,dy] of [[385,245,1,0],[580,238,-1,0],[330,163,.6,.8],[496,335,0,-1],[703,234,1,0]]){
  const g=cast('tide',x,y,dx,dy),s=at(g,98),p=s.player;
  if(x===703)assert(s.sequence.corrections.length && p.x===756);
  assert(p.z>40 && wet(draw(s,'tide-breaker'),p.x,p.y-p.z),'the rider lost the crest');
  assert(wet(draw(s,'tide-wake'),x,y,14),'the road moved with the crest');
  assert(draw(s).length>100);
}
// Exercise the composited path as well as the short-run fallback above.
// A focused canvas must refract the street below this same world rectangle.
{
  const s=at(cast('tide',580,238,-1,0),98),p=s.player;
  const canvas={width:1600,height:900},sample=[],blit=[];
  globalThis.OffscreenCanvas=class{
    getContext(){
      return {
        createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
        clearRect(){},putImageData(){},
        drawImage(src,...args){if(src===canvas)sample.push(args);}
      };
    }
  };
  const c={canvas,save(){},restore(){},getTransform:()=>({a:2.08,d:2.08,e:-32,f:-16}),
    drawImage(src,...args){blit.push(args);}};
  try{
    A.arts.tide.draw(c,p,s,false,key=>key==='tide-breaker');
    assert.equal(blit.length,2);
    assert.deepEqual(blit[0],blit[1]);
    const [x,y,w,h]=blit[0];
    assert(x<p.x && x+w>p.x && y<p.y-p.z && y+h>p.y-p.z);
    assert(Math.abs(sample[0][0]-(x*2.08-32))<5);
    assert.equal(sample[0][1],y*2.08-16);
  }finally{delete globalThis.OffscreenCanvas;}
}
console.log('Live thunder and tide: five slot casts, projected hands, fixed strikes, wet road, collisions, contacts and misses passed.');
