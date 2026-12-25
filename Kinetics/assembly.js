/* The content boundary. No DOM, disk, dynamic code or renderer. */
(() => {
'use strict';
const format='skill-set/1',api='skill-engine/1';
const own=(o,k)=>Object.hasOwn(o,k);
const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)};
const list=(v,min,max)=>Array.isArray(v)&&v.length>=min&&v.length<=max;
const num=(v,l,h)=>Number.isFinite(v)&&v>=l&&v<=h;
const int=(v,l,h)=>Number.isInteger(v)&&num(v,l,h);
const code=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]{0,39}$/.test(v)&&!(v in Object.prototype);
function fields(o,names,where){
  check(o&&typeof o==='object'&&!Array.isArray(o),where+' 应为对象');
  for(const k of Object.keys(o))check(names.includes(k),where+' 不支持字段 '+k);
}
function index(items,what,validate){
  check(list(items,0,32),what+' 最多 32 项');
  const map=Object.create(null);
  for(const v of items){
    check(code(v?.id)&&!own(map,v.id),what+' 标识无效或重复 '+v?.id);
    validate(v);map[v.id]=v;
  }
  return map;
}
const poseNames=['rush','slide','punch','kick','sweep','uppercut','slam'];
const parts=['rh','lh','rf','lf'];
function action(a){
  const where='动作 '+a.id;
  fields(a,['id','pose','blend','keys','airKeys','pixels'],where);
  check(poseNames.includes(a.pose),where+' 缺少可用的素体姿态');
  check(int(a.blend??4,1,12),where+' 过渡应为 1 到 12 步');
  if(own(a,'pixels')){
    const b=a.pixels;
    fields(b,['artist','palette','frames'],where);
    check(typeof b.artist==='string'&&b.artist.trim()&&b.artist.length<=48,where+' 请标明图帧作者');
    check(list(b.palette,1,15)&&b.palette.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)),where+' 需 1 至 15 种颜色');
    check(list(b.frames,2,24),where+' 需 2 至 24 张像素帧');
    let last=-1,width,height;
    for(const frame of b.frames){
      fields(frame,['at','rows'],where);
      check(num(frame.at,0,3)&&frame.at>last&&(last>=0||frame.at===0),where+' 首帧应为 0，之后按序排列');
      last=frame.at;
      check(list(frame.rows,1,96),where+' 画布高度超限');
      width??=frame.rows[0]?.length;height??=frame.rows.length;
      check(int(width,1,128)&&height===frame.rows.length&&frame.rows.every(row=>typeof row==='string'&&
        row.length===width&&/^[0-9a-f]+$/.test(row)&&[...row].every(n=>parseInt(n,16)<=b.palette.length))&&
        frame.rows.some(row=>/[1-9a-f]/.test(row)),where+' 画布大小、透明度或色号有误');
    }
  }
  for(const prop of ['keys','airKeys']){
    if(!own(a,prop))continue;
    check(list(a[prop],1,16),where+' 需要 1 到 16 个关键姿势');
    let prev=0;
    for(const k of a[prop]){
      fields(k,['at',...parts,'lean','turn'],where);
      check(num(k.at,0,3)&&k.at>prev&&k.at<3&&Object.keys(k).length>1,where+' 帧位须递增，位于 0 与 3 之间');
      prev=k.at;
      for(const part of parts)if(own(k,part))check(list(k[part],3,3)&&k[part].every(x=>num(x,-15,15)),where+' 手脚偏移应为三个数，范围 ±15');
      for(const key of ['lean','turn'])if(own(k,key))check(num(k[key],-.65,.65),where+' 旋转超出范围');
    }
  }
}
function effect(f){
  const where='特效 '+f.id;
  fields(f,['id','type','on','color','delay','life','size','width'],where);
  check(['ring','arc','rays','burst'].includes(f.type)&&['start','active','hit'].includes(f.on),where+' 形态或触发点未知');
  check(typeof f.color==='string'&&/^#[a-f0-9]{6}$/i.test(f.color),where+' 需使用六位颜色');
  check(int(f.delay??0,0,120)&&int(f.life,2,180)&&int(f.size,3,260)&&num(f.width??2,.5,8),where+' 延迟、寿命、半径或线宽无效');
}
function asset(p){
  fields(p,['schema','id','name','version','author','value'],'素材文件');
  check(code(p.id)&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=32,'素材名称或标识无效');
  check(typeof p.version==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(p.version),'素材版本示例 1.0.0');
  if(own(p,'author'))check(typeof p.author==='string'&&p.author.trim()&&p.author.length<=48,'素材署名无效');
  check(p.value&&typeof p.value==='object'&&!Array.isArray(p.value)&&!own(p.value,'id'),'素材的 id 应位于顶层');
  const type=p.schema==='action-slot/1'?'actions':p.schema==='effect-slot/1'?'effects':null;
  check(type,'未知素材格式');
  (type==='actions'?action:effect)({...p.value,id:p.id});
  return type;
}
function inspect(p){
  fields(p,['schema','id','name','kind','version','author','summary','requires','actions','effects','moves','routes'],'技能包');
  check(p.schema==='skill-pack/2'&&code(p.id)&&!own(BodyKit.families,p.id),'需要 skill-pack/2 和独立的技能标识');
  check(typeof p.version==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(p.version),'版本示例 1.0.0');
  check(typeof p.summary==='string'&&p.summary.trim()&&p.summary.length<=140,'请填写 1 到 140 字的变更说明');
  check(typeof p.name==='string'&&p.name.trim()&&p.name.length<=16&&['body','element'].includes(p.kind),'技能名或类型无效');
  if(own(p,'author'))check(typeof p.author==='string'&&p.author.trim()&&p.author.length<=48,'作者名称无效');
  const deps=p.requires??[];
  check(list(deps,0,8)&&new Set(deps).size===deps.length&&deps.every(d=>code(d)&&d!==p.id&&!BodyKit.ids.includes(d)),'依赖标识重复或无效');
  const poses=index(p.actions,'动作槽',action),fx=index(p.effects,'特效槽',effect);
  check(list(p.moves,1,12)&&list(p.routes,0,12),'每包 1 到 12 招，至多 12 条连招');
  const used=new Set(),finishes=new Set();
  const moves=index(p.moves,'招式',m=>{
    fields(m,['id','name','from','action','fx','weight','reach','angle','push','lift','hang','tint','distance',
      'wind','active','cancel','duration','contactStart','contactEnd','steer'],'招式 '+m.id);
    check(code(m.from)&&BodyKit.moves[m.from]?.effect==='strike','未知体术模板 '+m.from);
    check(code(m.action)&&own(poses,m.action),'招式 '+m.id+' 缺少动作槽 '+m.action);
    check(list(m.fx,0,6)&&new Set(m.fx).size===m.fx.length,'特效列表无效 '+m.id);
    for(const key of m.fx)check(code(key)&&own(fx,key),'招式 '+m.id+' 缺少特效槽 '+key);
    if(own(m,'weight'))check(int(m.weight,0,100)&&!['uppercut','slam'].includes(m.from),'空中模板仅供跳跃连招收尾，基础权重须为 0 到 100');
    if(m.tint!==undefined)check(typeof m.tint==='string','颜色应为字符串');
  });
  index(p.routes,'连招',r=>{
    fields(r,['id','path','move','air','window','cooldown','open'],'连招 '+r.id);
    check(code(r.move)&&own(moves,r.move)&&list(r.path,2,5)&&r.path.includes(p.id),'连招 '+r.id+' 必须使用本包和本包收尾招式');
    for(const k of r.path){
      check(code(k)&&(BodyKit.ids.includes(k)||k===p.id||deps.includes(k)),'连招 '+r.id+' 请声明依赖 '+k);
      used.add(k);
    }
    check(r.path.filter(k=>k==='jump').length<=1,'连招 '+r.id+' 不能在落地前重复跳跃');
    const air=r.path.slice(0,-1).includes('jump');
    if(own(r,'air'))check(r.air===air,'连招 '+r.id+' 的空中要求与跳跃顺序不符');
    finishes.add(r.move);
  });
  for(const m of p.moves)check(own(m,'weight')||finishes.has(m.id),'招式 '+m.id+' 既没有权重也没有连招引用');
  for(const d of deps)check(used.has(d),'未使用的依赖 '+d);
  return {poses,fx};
}
function setOf(packs){
  check(list(packs,0,60),'技能包数量超出上限');
  const byId=new Map(),done=new Set(),chain=new Set(),ordered=[];
  for(const p of packs){
    check(code(p?.id)&&!byId.has(p.id),'技能包标识重复或无效 '+p?.id);
    byId.set(p.id,p);
  }
  function visit(id){
    if(done.has(id))return;
    check(!chain.has(id),'循环依赖 '+[...chain,id].join(' → '));
    const p=byId.get(id);check(p,'缺少依赖 '+id);
    chain.add(id);
    check(list(p.requires??[],0,8),'依赖表无效 '+id);
    for(const d of p.requires??[]){check(code(d),'依赖标识无效');visit(d)}
    chain.delete(id);done.add(id);ordered.push(p);
  }
  [...byId.keys()].sort().forEach(visit);
  return {schema:format,packs:ordered};
}
function canonical(v){
  if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
  if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
  return JSON.stringify(v);
}
// A compact deterministic replay discriminator. Saved manifests use full SHA-256.
function tag(value){
  const text=canonical(value);let hash=2166136261;
  for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
  return (hash>>>0).toString(16).padStart(8,'0');
}
function compile(raw){
  if(!raw)return BodyKit;
  if(raw.schema==='skill-pack/1')return BodyRegistry.extend(BodyKit,raw);
  if(raw.schema==='skill-pack/2')raw=setOf([raw]);
  fields(raw,['schema','packs'],'装配');
  check(raw.schema===format,'不支持的装配格式');
  const deck=setOf(structuredClone(raw.packs));
  if(!deck.packs.length)return BodyKit;
  const families={...BodyKit.families},moves={...BodyKit.moves},routes={...BodyKit.routes};
  for(const p of deck.packs){
    const {poses,fx}=inspect(p),pool=[];
    for(const m of p.moves){
      check(!own(moves,m.id),'招式标识已占用 '+m.id);
      const {id,from,weight,action,fx:ids,...values}=m;
      const spec=moves[id]={...BodyKit.moves[from],...values,animation:poses[action],cues:ids.map(k=>fx[k]),owner:p.id};
      if(own(m,'weight'))pool.push([id,weight]);
      if(spec.pose==='sweep')check(spec.active>1,'横扫至少需要 2 步');
      check(spec.animation.blend==null||spec.animation.blend<=spec.cancel,'动作过渡不能晚于可接招时刻');
    }
    families[p.id]={name:p.name,kind:p.kind,moves:pool};
    for(const {id,...r} of p.routes){
      check(!own(routes,id),'连招标识已占用 '+id);
      routes[id]={open:96,window:72,cooldown:360,air:r.path.slice(0,-1).includes('jump'),element:p.kind==='element',...r};
    }
  }
  // A recipe that fires inside another sequence consumes its inputs.
  const pairs=Object.entries(routes);
  for(const [i,a] of pairs)for(const [j,b] of pairs){
    if(i===j)continue;
    const key='/'+a.path.join('/')+'/';
    const occupied='/'+b.path.slice(0,-1).join('/')+'/';
    check(key!=='/'+b.path.join('/')+'/'&&!occupied.includes(key),'连招冲突 '+i+' ↔ '+j+'，请修改按键顺序');
  }
  const revision=BodyKit.revision+'+'+api+'+'+deck.packs.map(p=>p.id+'@'+p.version).join('+')+'~'+tag(deck);
  return BodyRegistry.compile({revision,families,moves,routes});
}
function migrate(cat,old,slots=old.slots){
  const out=cat.defaults();
  out.slots=slots.map(k=>cat.ids.includes(k)?k:null);
  out.disabledRoutes=(old.disabledRoutes||[]).filter(id=>Object.hasOwn(cat.routes,id));
  for(const k of cat.ids){
    const prev=old.groups[k],next=out.groups[k];
    if(!prev)continue;
    const weights={...next.weights};
    for(const id in weights)if(own(prev.weights,id))weights[id]=prev.weights[id];
    if(Object.values(weights).some(Boolean))out.groups[k]={mode:prev.mode,weights};
  }
  return cat.normalize(out);
}
function bindings(route){
  return [...new Set([...route.path,'dash','attack','jump'])].slice(0,3);
}
globalThis.BodyAssembly=Object.freeze({format,api,inspect,asset,setOf,compile,migrate,bindings,canonical,tag});
})();
