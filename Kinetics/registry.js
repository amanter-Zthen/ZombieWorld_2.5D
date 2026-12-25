/* Pure data compiler. Unknown keys, bad references and ambiguous routes fail at load. */
(() => {
'use strict';
const schema='body-kit/1';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const dict=x=>x!=null&&typeof x==='object'&&!Array.isArray(x);
const valid=(b,msg)=>{if(!b)throw new RangeError(msg)};
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function freeze(o){
  if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}
  return o;
}
function id(key){
  valid(typeof key==='string'&&/^[a-z][a-z0-9_-]{0,39}$/.test(key)&&!(key in Object.prototype),'无效标识符');
}
function label(s){valid(typeof s==='string'&&s.trim().length>0&&s.length<=16,'名称应为 1 到 16 个字符')}
function fields(o,allowed){
  valid(dict(o)&&Object.keys(o).every(k=>allowed.includes(k)),'存在未支持的字段');
}
const effects=['strike','jump','city'],poses=['rush','slide','kick','punch','sweep','slam','uppercut'];
const motion=['still','advance','decelerate','lunge','dive','rise','launch'];
function validateMove(m){
  label(m.name);
  valid(effects.includes(m.effect),'未知技能执行方式');
  if(m.effect==='jump')return;
  if(m.effect==='city'){valid(['spray','wall','wing'].includes(m.native),'未知街区效果');return}
  valid(poses.includes(m.pose)&&motion.includes(m.motion),'未知动作姿态或位移');
  valid(integer(m.wind,1,120)&&integer(m.active,1,180)&&integer(m.cancel,m.wind+1,360)&&
    integer(m.duration,Math.max(m.wind+m.active,m.cancel),480),'时序不合法');
  valid(integer(m.contactStart??m.wind,m.wind,m.wind+m.active-1)&&
    integer(m.contactEnd??(m.wind+m.active-1),m.contactStart??m.wind,m.wind+m.active-1),'命中区间不合法');
  valid(integer(m.reach,1,360)&&integer(m.angle,1,180)&&integer(m.damage,0,1000)&&integer(m.push,0,180)&&
    Number.isFinite(m.steer)&&m.steer>=0&&m.steer<=1,'判定参数越界');
  if(m.lift!=null||m.hang!=null)valid(integer(m.lift,1,120)&&integer(m.hang,5,240),'浮空参数越界');
  if(m.distance!=null)valid(integer(m.distance,0,220),'位移越界');
  if(m.tint!=null)valid(/^#[0-9a-f]{6}$/i.test(m.tint),'颜色格式错误');
}
function compile(def){
  const {revision,moves,families,routes}=def;
  const ids=Object.keys(families);
  valid(ids.length>=3&&ids.length<=64,'动作池数量不合法');
  for(const [key,m] of Object.entries(moves)){id(key);validateMove(m)}
  for(const [key,f] of Object.entries(families)){
    id(key);label(f.name);
    valid(['body','element'].includes(f.kind)&&Array.isArray(f.moves)&&f.moves.length>0&&f.moves.length<=12,'动作池不合法');
    const seen=new Set();
    for(const [name,weight] of f.moves){
      id(name);valid(own(moves,name)&&integer(weight,0,100)&&!seen.has(name),'动作重复、缺失或权重无效');
      seen.add(name);
    }
    valid(f.moves.some(m=>m[1]>0),'至少应有一招可用');
  }
  const patterns=new Set();
  for(const [key,r] of Object.entries(routes)){
    id(key);id(r.move);
    valid(own(moves,r.move)&&Array.isArray(r.path)&&r.path.length>=2&&r.path.length<=5&&
      r.path.every(k=>ids.includes(k))&&new Set(r.path).size<=3,'连招引用错误或超过三槽');
    const token=r.path.join('/');
    valid(!patterns.has(token),'重复的连招序列');patterns.add(token);
    valid(integer(r.open,1,360)&&integer(r.window,1,360)&&integer(r.cooldown,0,3600),'连招窗口或冷却越界');
    valid(typeof r.air==='boolean'&&(!r.air||r.path.slice(0,-1).includes('jump')),'空中连招缺少跳跃');
    if(r.element)valid(r.path.some(k=>families[k].kind==='element'),'元素连招必须包含元素技能');
    valid(moves[r.move].effect!=='jump','跳跃不能作为终结技模板');
    if(moves[r.move].native==='wing')valid(r.path.at(-2)==='dash','燕翼需要冲刺作为上一招');
    if(moves[r.move].native)valid(r.path.at(-1)==='fire','火焰终结技需要喷火');
    if(['dive','rise'].includes(moves[r.move].motion))valid(r.air,'空中位移需要跳跃');
  }
  for(const key of patterns)for(const other of patterns)valid(!other.startsWith(key+'/'),'短连招吞掉长连招，请调整序列');
  const routeNames=Object.keys(routes);
  function defaults(){
    return {schema,slots:['dash','attack','jump'],groups:Object.fromEntries(ids.map(key=>[key,{
      mode:'weighted',weights:Object.fromEntries(families[key].moves)
    }]))};
  }
  function normalize(raw){
    valid(dict(raw)&&raw.schema===schema,'不兼容的体术配置');
    valid(Array.isArray(raw.slots)&&raw.slots.length===3&&
      [0,1,2].every(i=>raw.slots[i]===null||ids.includes(raw.slots[i])),'请使用三个有效槽位或留空');
    const assigned=raw.slots.filter(k=>k!==null);
    valid(new Set(assigned).size===assigned.length,'非空槽须装备不同技能');
    valid(dict(raw.groups)&&Object.keys(raw.groups).length===ids.length,'配置与当前技能表不一致');
    const out=defaults();out.slots=raw.slots.slice();
    // Omit the default field to preserve earlier tape digests byte for byte.
    if(own(raw,'disabledRoutes')){
      const off=raw.disabledRoutes;
      valid(Array.isArray(off)&&off.length<=routeNames.length&&new Set(off).size===off.length&&
        Array.from(off).every(key=>routeNames.includes(key)),'关闭的连招标识无效');
      if(off.length)out.disabledRoutes=off.slice().sort();
    }
    for(const k of ids){
      const g=raw.groups[k],target=out.groups[k];
      valid(dict(g)&&['cycle','weighted'].includes(g.mode),'未知轮换方式');
      valid(dict(g.weights)&&Object.keys(g.weights).length===families[k].moves.length,'动作数量不符');
      target.mode=g.mode;
      let total=0;
      for(const [name] of families[k].moves){
        const n=g.weights[name];
        valid(own(g.weights,name)&&integer(n,0,100),'权重须在 0 到 100 之间');
        target.weights[name]=n;total+=n;
      }
      valid(total>0,'每类至少保留一个动作');
    }
    return freeze(out);
  }
  function equip(kit,slot,k){
    valid(integer(slot,1,3)&&(k===null||ids.includes(k)),'无效的槽位');
    const slots=kit.slots.slice(),j=k===null?-1:slots.indexOf(k);
    if(j>=0)slots[j]=slots[slot-1];
    slots[slot-1]=k;
    return normalize({...kit,slots});
  }
  function change(kit,k,patch){
    valid(ids.includes(k)&&dict(patch),'未知类别');
    return normalize({...kit,groups:{...kit.groups,[k]:{...kit.groups[k],...patch}}});
  }
  function chances(kit,k){
    const g=kit.groups[k],weights=families[k].moves.map(([id])=>g.mode==='cycle'?Number(g.weights[id]>0):g.weights[id]);
    const total=weights.reduce((sum,n)=>sum+n,0);
    return weights.map(n=>n/total);
  }
  // A percentage edit redistributes the remainder across the other enabled
  // actions. Use a fixed drag-start ratio and assign integer remainders once.
  function percent(kit,k,move,value,initial=kit.groups[k]?.weights){
    const ids=families[k]?.moves.map(([id])=>id);
    valid(ids?.length>1&&ids.includes(move)&&integer(value,0,100),'无效动作配比');
    const rest=ids.filter(id=>id!==move);
    valid(rest.every(id=>integer(initial?.[id],0,100)),'无效的起始配比');
    const total=rest.reduce((n,id)=>n+initial[id],0),left=100-value,weights={[move]:value};
    const remainder=rest.map(id=>{
      const share=left*(total?initial[id]/total:1/rest.length);
      weights[id]=Math.floor(share);
      return {id,tail:share-weights[id]};
    }).sort((a,b)=>b.tail-a.tail);
    const missing=left-rest.reduce((sum,id)=>sum+weights[id],0);
    for(let i=0;i<missing;i++)weights[remainder[i].id]++;
    return change(kit,k,{weights});
  }
  const buttons=(kit,key)=>routes[key].path.map(k=>kit.slots.indexOf(k)+1).join('');
  const compatible=kit=>routeNames.filter(key=>routes[key].path.every(k=>kit.slots.includes(k)));
  const available=kit=>compatible(kit).filter(key=>!kit.disabledRoutes?.includes(key));
  function setRoute(kit,key,enabled){
    valid(routeNames.includes(key)&&typeof enabled==='boolean','未知连招或开关状态');
    const off=new Set(kit.disabledRoutes);
    if(enabled)off.delete(key);else off.add(key);
    return normalize({...kit,disabledRoutes:[...off]});
  }
  function choose(kit,k,state){
    const list=families[k].moves,g=kit.groups[k],s=state[k];
    const weights=list.map(([id])=>g.weights[id]);
    valid(weights.some(w=>w>0),'动作池不能为空');
    let j;
    if(g.mode==='cycle'){
      j=s.last;
      do{j=(j+1)%list.length}while(!weights[j]);
    }else if(weights.filter(Boolean).length===1){
      j=weights.findIndex(Boolean);
    }else{
      let x=s.r;x^=x<<13;x^=x>>>17;x^=x<<5;s.r=x>>>0;
      let roll=s.r/4294967296*weights.reduce((a,b)=>a+b,0);
      j=0;while(j<weights.length-1&&roll>=weights[j])roll-=weights[j++];
    }
    s.last=j;
    return list[j][0];
  }
  // Seeds depend on stable names. Adding a skill cannot perturb existing streams.
  function streams(seed){
    valid(integer(seed,1,0xffffffff),'无效回放种子');
    return Object.fromEntries(ids.map(k=>{
      let n=seed;for(const ch of k)n=Math.imul(n^ch.charCodeAt(0),16777619);
      return [k,{r:(n>>>0)||1,last:-1}];
    }));
  }
  const api={schema,revision,ids,families,moves,routes,defaults,normalize,equip,change,chances,percent,buttons,compatible,available,setRoute,streams,choose};
  normalize(defaults());
  return freeze(api);
}
// A local JSON experiment may reuse a tested movement profile. Its values
// are data only, with no code, paths, network access or callback evaluation.
function extend(base,pack){
  fields(pack,['schema','id','name','kind','moves','routes']);
  valid(pack.schema==='skill-pack/1','未知技能包版本');id(pack.id);label(pack.name);
  valid(!own(base.families,pack.id)&&Array.isArray(pack.moves)&&pack.moves.length>=1&&pack.moves.length<=12,'重复技能或动作数无效');
  const moves={...base.moves},routes={...base.routes},pool=[];
  for(const v of pack.moves){
    fields(v,['id','name','from','weight','reach','damage','angle','push','lift','hang','tint','distance',
      'wind','active','cancel','duration','contactStart','contactEnd','steer']);
    id(v.id);id(v.from);
    const src=base.moves[v.from];
    valid(!own(moves,v.id)&&src?.effect==='strike'&&!['rise','dive'].includes(src.motion),'动作模板无效');
    const {id:key,from,weight,...params}=v;
    moves[key]={...src,...params};
    if(weight!=null)pool.push([key,weight]);
  }
  const families={...base.families,[pack.id]:{name:pack.name,kind:pack.kind,moves:pool}};
  valid(Array.isArray(pack.routes)&&pack.routes.length<=12,'连招数量无效');
  for(const r of pack.routes){
    fields(r,['id','path','move','open','window','cooldown','air']);
    id(r.id);valid(!own(routes,r.id)&&Array.isArray(r.path)&&r.path.includes(pack.id)&&
      pack.moves.some(v=>v.id===r.move),'新连招须使用本技能与本包终结技');
    const {id:key,...params}=r;
    routes[key]={open:96,window:72,cooldown:360,air:false,element:pack.kind==='element',...params};
  }
  return compile({revision:base.revision+'+'+pack.id,moves,families,routes});
}
globalThis.BodyRegistry=freeze({compile,extend});
})();
