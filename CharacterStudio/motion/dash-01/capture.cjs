// Capture existing simulation output in memory. No workbench, player files or service access.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../Lab');
const source={};
for (const name of ['stage.js','core.js','layout.js']){
 const file=path.join(root,name);
 source[name]=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 require(file);
}
const sim=globalThis.CitySim,layout=globalThis.CityLayout;
const action=sim.actions[0];
assert.equal(action.kind,'dash');
const right=id=>({x:1,y:0,id});
function capture(which){
 const map=layout.original();
 if(which!=='target')map.target=null;
 if(which==='wall')map.props=[{x:402,y:198,w:18,h:80}];
 const w=sim.create(map,sim.defaults()),log=[];
 for(let clock=0;clock<48;clock++){
  const actions=clock===0?[right(1)]:(which==='chain'&&clock===5?[right(2)]:[]);
  sim.step(w,{x:0,y:0,actions});
  log.push({clock,tick:w.tick,kind:w.current?.kind||null,age:w.current?.age??null,dx:+(w.p.x-map.spawn.x).toFixed(5),dy:+(w.p.y-map.spawn.y).toFixed(5),hold:w.hitstop,hits:w.hits});
 }
 return log;
}
const free=capture('free'),target=capture('target'),chain=capture('chain'),wall=capture('wall');
assert.equal(sim.Hz,120);assert.equal(free[0].age,0);assert.equal(free[0].dx,0);
assert.equal(free[17].dx,95);assert.equal(free[28].kind,'dash');assert.equal(free[29].kind,null);
assert.equal(chain.find(f=>f.kind==='sweep').clock,16);
assert(target.some(f=>f.hits>0&&f.hold>0));
assert(wall[17].dx<95&&wall[17].dx>0);
const hold=target.filter((f,i)=>i&&f.tick===target[i-1].tick);
assert(hold.every(f=>f.dx===target[f.clock-1].dx&&f.age===target[f.clock-1].age));
const data={source,hz:sim.Hz,action:{wind:action.wind,active:action.active,duration:action.duration,cancel:action.cancel,stride:sim.defaults().stride},free,target,chain,wall};
console.log({node:process.version,hz:sim.Hz,dash:data.action,steps:free.slice(0,18).map(o=>o.dx),sweepAt:chain.find(f=>f.kind==='sweep').clock,stoppedTicks:hold.length,wallTravel:wall[17].dx});
fs.writeFileSync(path.join(__dirname,'city-traces.json'),JSON.stringify(data)+'\n');
