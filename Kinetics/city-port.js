/* The sole adapter for City 07 fire-3. Keep legacy data and the Lab intact.
   The controller owns input, branching and cooldowns. The original simulator
   owns the flame jet, rotational wall, wing sweep, residuals and occlusion. */
(() => {
'use strict';
const C=CitySim;
// Only historical runs identify a contact by its slot in the generated formation.
const targetId=t=>t.entityId??t.index;
function create(layout,scene){
  const {map,settings}=layout?CityLayout.unpack(layout):{settings:C.defaults()};
  const options={...settings,slow:false,cooldown:false};
  if(!scene)return C.create(map||CityLayout.original(),options);
  // A mutable map wrapper lets a jumper pass low obstacles without editing the snapshot.
  options.formation=false;
  const w=C.create({...scene.geometry},options);
  w.targets=scene.entities.map(entity=>{
    // Reuse the native initializer once per authored position, including recoil home and cast flags.
    const [t]=C.create({...w.map,target:entity},options).targets;
    if(!t||t.r!==entity.enemy.radius)throw new RangeError('无法放置街区目标 '+entity.id);
    return Object.assign(t,{entityId:entity.id,enemy:entity.enemy});
  });
  return w;
}
function captureDash(g,action){
  const p=g.w.p;
  g.dash={x:p.x,y:p.y,fx:action.fx,fy:action.fy,length:g.w.settings.stride,speed:0};
}
function step(g,x,y,fixed,vx,vy){
  const {w,action:a}=g,p=w.p,settings=w.settings;
  const native=a?.spec.native;
  const before=w.flames.length||w.wings.length||native?w.targets.map(t=>[t.fire,t.spin,t.wing]):null;
  const input={x,y};
  if(native){
    if(a.age===0){
      // Only bridge the release edge. Physical openers already ran exactly once.
      const prefix={spray:'',wall:'12',wing:'21'}[native];
      w.demo=true;w.chain=prefix;w.last=w.clock;
      if(native==='wing'){
        if(!g.dash)throw Error('Missing dash origin');
        w.dash={...g.dash};
        a.fx=g.dash.fx;a.fy=g.dash.fy;
      }
      input.actions=[{id:3,x:a.fx,y:a.fy}];
    }
  }else{
    w.current=null;
    if(fixed){
      const speed=Math.hypot(vx,vy);
      w.settings={...settings,speed:speed||settings.speed,accel:0,brake:0,turn:0};
      input.x=speed?vx/speed:0;input.y=speed?vy/speed:0;
    }
  }
  try{C.step(w,input)}
  finally{w.settings=settings;w.demo=false}
  if(native){
    const legacy=w.current;
    if(!legacy||legacy.id!==3||legacy.boost!==a.boost||legacy.kind!==(native==='wing'?'wing':'fire'))
      throw Error('Incompatible City 07 fire adapter');
    for(const name of ['wind','active','duration','cancel','fx','fy'])a[name]=legacy[name];
  }
  if(!before)return;
  const tags=['fire','spin','wing'];
  for(const t of w.targets){
    for(const [i,tag] of tags.entries()){
      if(t[tag]===before[t.index][i])continue;
      const id=['spray','wall','wing'][i];
      if(g.legacyValues){const amount=[14,36,42][i];t.damage+=amount;g.stats.damage+=amount}
      g.stats.hits++;
      g.events.push({type:'hit',at:g.clock,id,family:'fire',target:targetId(t),x:t.x,y:t.y-t.z,
        dx:t.dx,dy:t.dy,cast:t[tag],kind:tag});
    }
  }
}
globalThis.CityBodyPort=Object.freeze({create,targetId,captureDash,step});
})();
