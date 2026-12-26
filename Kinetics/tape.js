/* A tape records player intent, including changes to the loadout during a run.
   Legacy city-run/1 files stay with CityRecords and are never relabelled. */
(() => {
'use strict';
const K=BodyKit,S=BodySim,MAX=S.Hz*600,limit=24000,schema='body-run/1';
const check=(ok,msg='无效体术回放')=>{if(!ok)throw new RangeError(msg)};
function catalogFor(pack){
  if(pack==null)return K;
  if(pack.schema==='skill-pack/1')return BodyRegistry.extend(K,pack);
  return BodyAssembly.compile(pack);
}
function session(kit,seed,layout=null,pack=null,practice=null,scene=null){
  const catalog=catalogFor(pack);
  const game=S.create({catalog,kit,seed,layout,practice,scene});
  return {game,x:0,y:0,armed:true,record:{schema,actionOnly:true,revision:catalog.revision,seed,hz:S.Hz,
    kit:game.kit,layout,pack,practice:game.practice,...(game.scene?{scene:game.scene}:{}),steps:0,commands:[]}};
}
function digest(g){
  const fix=n=>Math.round(n*10000);
  const pos=p=>[p.x,p.y,p.vx,p.vy].map(fix);
  return {ticks:g.tick,stats:{...g.stats},counts:{...g.counts},pose:[...pos(g.w.p),fix(g.w.p.z),g.action?.id||'',g.action?.age||0],
    targets:g.w.targets.map(t=>[...pos(t),t.damage,fix(t.z),t.flight?.age||0]),cooldown:{...g.cooldown},
    queue:g.queue.map(e=>[e.id,e.family,e.route]),chain:g.chain.map(e=>[e.at,e.family]),
    casts:[g.w.cast,g.w.flames.length,g.w.wings.length],kit:g.kit,
    random:g.catalog.ids.map(k=>[g.random[k].r,g.random[k].last]),
    // Check the ordered initial content too, including props untouched by this particular run.
    ...(g.scene?{sceneTag:BodyAssembly.tag(g.scene)}:{}),
    // Absent without focus, so summaries of earlier recordings keep their exact shape.
    ...(g.practice.focus?{focus:[g.focus.level,g.focus.phase]}:{})};
}
function full(rec){return rec.steps>=MAX||rec.commands.length>=limit}
function tick(ctx,input={}){
  const g=ctx.game,rec=ctx.record,{x=0,y=0,edges=[]}=input;
  S.step(g,input);
  if(!ctx.armed)return;
  if(full(rec)){ctx.armed=false;return}
  if(ctx.x!==x||ctx.y!==y||edges.length||input.kit){
    rec.commands.push([rec.steps,x,y,edges.map(e=>[e.slot,e.x??x,e.y??y]),input.kit?g.kit:null]);
  }
  ctx.x=x;ctx.y=y;rec.steps++;
}
function finish(ctx){
  check(ctx.armed,'本轮记录已满，复位可开始新的记录');
  return {...ctx.record,commands:ctx.record.commands.slice(),end:digest(ctx.game)};
}
function open(record){
  check(record?.schema===schema&&record.hz===S.Hz,'需要当前版本的体术回放');
  const catalog=catalogFor(record.pack);
  check(record.revision===catalog.revision,'回放技能版本不同');
  check(Number.isInteger(record.steps)&&record.steps>=0&&record.steps<=MAX&&record.end);
  check(record.layout===null||typeof record.layout==='string'&&record.layout.length<65536);
  check(Array.isArray(record.commands)&&record.commands.length<=limit);
  const field=Object.hasOwn(record,'scene');
  check(field===Object.hasOwn(record.end,'sceneTag')&&(!field||record.scene!=null&&record.actionOnly===true),
    '街区回放缺少有效场景或校验信息');
  // Recordings made before practice options existed have no such field and use the defaults.
  const game=S.create({catalog,kit:record.kit,seed:record.seed,layout:record.layout,practice:record.practice,
    scene:field?record.scene:null});
  game.legacyValues=record.actionOnly!==true;
  let last=-1,cursor=0,x=0,y=0;
  for(const row of record.commands){
    check(Array.isArray(row)&&row.length===5);
    const [at,dx,dy,list,kit]=row;
    check(Number.isInteger(at)&&at>last&&at<record.steps&&[-1,0,1].includes(dx)&&[-1,0,1].includes(dy));
    check(Array.isArray(list)&&list.length<=8&&list.every(e=>Array.isArray(e)&&e.length===3&&
      [1,2,3].includes(e[0])&&[-1,0,1].includes(e[1])&&[-1,0,1].includes(e[2])));
    if(kit!==null)catalog.normalize(kit);
    last=at;
  }
  // Reuse the exact input edges for timing feedback in the player.
  let lastEdges;
  return {game,steps:record.steps,edges:()=>lastEdges,advance(){
    if(game.clock>=record.steps)return false;
    const row=record.commands[cursor];
    const next={x,y};
    if(row&&row[0]===game.clock){
      cursor++;next.x=x=row[1];next.y=y=row[2];
      next.edges=row[3].map(([slot,x,y])=>({slot,x,y}));
      if(row[4])next.kit=row[4];
    }
    lastEdges=next.edges;
    S.step(game,next);return true;
  },matches(){return game.clock===record.steps&&JSON.stringify(digest(game))===JSON.stringify(record.end)}};
}
function verify(r){
  const playback=open(r);
  while(playback.advance()){}
  return playback.matches();
}
// Isolated, executable skill checks for the editor and CLI. Select each
// variant on purpose, then try each recipe on its own three-button layout.
function probe(pack){
  const cat=catalogFor(pack),results=[];
  const items=pack.schema==='skill-set/1'?pack.packs:[pack];
  function trial(cfg,slots,expected,route,gap){
    const ctx=session(cfg,713,null,pack);
    const hits=new Set();
    const until=(slots.length-1)*gap+(pack.schema==='skill-pack/1'?160:650);
    for(let t=0;t<until;t++){
      const n=slots[t/gap];
      tick(ctx,n?{edges:[{slot:Number(n)}]}:{});
      for(const e of ctx.game.events)if(e.type==='hit'&&e.id===expected)hits.add(e.target);
      if(t>=(slots.length-1)*gap+5&&!ctx.game.queue.length&&!ctx.game.action&&!ctx.game.flight)break;
    }
    const last=ctx.game.trail.at(-1);
    check(last?.id===expected&&last.route===route,'无法触发 '+expected+'，请检查按键顺序和跳跃时机');
    if(pack.schema!=='skill-pack/1'){
      check(!ctx.game.action&&!ctx.game.flight&&!ctx.game.queue.length,'未能收招 '+expected);
      // Follow through to locomotion and the default three families on the same simulation.
      const body=cat.normalize({...cfg,slots:['dash','attack','jump']});
      for(const slot of [2,1,3]){
        tick(ctx,{edges:[{slot}],kit:slot===2?body:undefined});
        for(let i=0;i<105;i++)tick(ctx);
        check(ctx.game.trail.at(-1)?.slot===slot&&!ctx.game.w.p.air,'基础动作未衔接 '+expected);
      }
    }
    check(verify(finish(ctx)),'回放不一致 '+expected);
    results.push({id:expected,route,slots,hits:hits.size,bindings:cfg.slots});
  }
  function boundary(cfg,route,digits,gap){
    const prefix=()=>{
      const g=S.create({catalog:cat,kit:cfg,seed:713});
      for(let i=0;i<digits.length-1;i++){
        if(i)for(let j=1;j<gap;j++)S.step(g);
        S.step(g,{edges:[{slot:+digits[i]}]});
      }
      return g;
    };
    const press=g=>S.step(g,{edges:[{slot:+digits.at(-1)}]}).events.some(e=>e.type==='commit'&&e.route===route);
    const quick=prefix();
    check(press(quick),'快速衔接无法触发 '+route);
    const near=prefix(),late=prefix();
    let elapsed=0;
    while(elapsed<cat.routes[route].window){
      const p=S.progress(late,route);
      if(!p?.ready||p.left<1)break;
      S.step(late);elapsed++;
    }
    for(let i=1;i<elapsed;i++)S.step(near);
    check(press(near),'末步无法接招 '+route);
    check(!press(late),'收尾窗口没有关闭 '+route);
  }
  for(const item of items){
    const key=item.id,commands=cat.families[key].moves;
    for(const [id] of commands){
      const weights=Object.fromEntries(commands.map(([other])=>[other,Number(other===id)]));
      const cfg=cat.change(cat.equip(cat.defaults(),3,key),key,{weights});
      trial(cfg,'3',id,'',20);
    }
    for(const def of item.routes){
      const r=cat.routes[def.id];
      const bindings=[...new Set([...r.path,...cat.ids])].slice(0,3);
      const cfg=cat.normalize({...cat.defaults(),slots:bindings});
      const digits=cat.buttons(cfg,def.id);
      trial(cfg,digits,r.move,def.id,Math.min(24,r.open,r.window));
      if(item.schema==='skill-pack/2'&&digits.length<=3){
        boundary(cfg,def.id,digits,1);
        if(r.open>1)boundary(cfg,def.id,digits,Math.min(12,r.open));
      }
    }
  }
  return results;
}
globalThis.BodyTape=Object.freeze({schema,session,tick,finish,open,verify,digest,probe,full});
})();
