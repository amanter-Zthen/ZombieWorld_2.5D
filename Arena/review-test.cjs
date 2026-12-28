// Independent art studies must work from the public scripts without a DOM.
'use strict';
const {strict:assert}=require('node:assert'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const writes=[];
const context=vm.createContext({structuredClone,localStorage:{
  getItem:()=>null,setItem:key=>writes.push(key),removeItem:key=>writes.push(key),clear:()=>writes.push('*')
}});
context.window=context;
const index=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,src] of index.matchAll(/<script src="([^"]+)"/g)){
  if(src.startsWith('ui/') && !['ui/review.js','ui/recipes.js'].includes(src))continue;
  vm.runInContext(fs.readFileSync(path.join(__dirname,src),'utf8'),context,{filename:src});
}
const A=context.Arena,D=A.direction,live=A.create({config:{mode:'free',guided:true,tier:2}});
assert(live.press(0)); // Leave an actual street prefix in progress during the review.
live.step(2);
const pre=JSON.stringify(live.state),tape=JSON.stringify(live.tape()),catalog=JSON.stringify(A.catalog);
const book=context.ArenaRecipes({mode:'free',tier:1,guided:true});
const find=term=>book.search(book.rows,term).map(row=>row.id).sort().join();
assert.equal(find('E-08'),'');
assert.equal(find('E-06'),'drive,rising');
assert.equal(find('E-05'),'falling');
assert.equal(find('E-04'),'');
assert.equal(A.designs.atTier('E-06',2).length,0);
assert.equal(A.designs.atTier('E-06',3).map(b=>b.id).join(),'drive');
assert.equal(A.designs.atTier('E-06',4).map(b=>b.id).join(),'rising');
assert.equal(A.designs.atTier('E-05',3).map(b=>b.id).join(),'falling');
assert.equal(A.designs.atTier('E-05',1).length,0);
assert.equal(find('结构K2'),'drive');
assert.equal(find('结构K3'),'falling');
assert.equal(find('结构K4'),'rising');
assert.equal(find('观感K2'),'');
assert.equal(find('观感K3'),'drive,falling');
assert.equal(find('观感K4'),'rising');
assert.equal(find('贴身抢位'),'drive');
assert.equal(find('E-07'),'');
assert.equal(book.byId.get('drive').outcome,'punch');
assert.equal(context.ArenaRecipes({mode:'free',tier:0,guided:true}).builtIns.length,0);
const combo=A.designs.describe(A.routeById('storm'));
assert.equal(combo.elements.join(),'E-06,E-07');
assert.equal(combo.brief,undefined);
assert.equal(A.designs.describe({path:['fire','attack','fire'],extension:true}).elements.join(),'E-04');
assert.equal(A.designs.describe({path:['unregistered']}),null);
let layers=0,depth=0,commands=0;
const stack=[];
const c=new Proxy({globalAlpha:1},{
  get(obj,key){
    if(key in obj)return obj[key];
    return (...args)=>{
      for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),String(key));
      if(key==='save'){depth++;stack.push(obj.globalAlpha);}
      if(key==='restore'){assert(--depth>=0);obj.globalAlpha=stack.pop();}
      if(key==='createRadialGradient'||key==='createLinearGradient')return {addColorStop(){}};
      commands++;
    };
  }
});
const canvas={width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}};
const studies={
  rising:{visual:4,structure:4,proposal:'BP-DASH,E-06,BP-JUMP',kit:A.liftFX,inputs:'1@0,2@36,3@68',join:91,contact:100,peak:105,end:186},
  falling:{visual:3,structure:3,proposal:'BP-JUMP,BP-DASH,E-05',kit:A.diveFX,inputs:'1@0,2@36,3@60',join:66,contact:82,peak:86,end:157},
  drive:{visual:3,structure:2,proposal:'BP-DASH,E-06',kit:A.punchFX,inputs:'1@0,2@32',join:60,contact:69,peak:71,end:118},
  orb:{inputs:'2@0',join:0,release:86,contact:108,peak:112,end:154}
};
function checkDesign(id,expected,cut,list){
  const card=A.designs.describe(book.byId.get(id).route);
  assert.equal(card.installed.length,0);
  assert.equal(card.elements.length,1);
  assert.equal(card.axis.join(),id==='falling'?'E-05':'E-06');
  assert.equal(card.proposal.length,card.order.length);
  assert.equal(card.brief.proposal.filter(s=>s.startsWith('E-')).join(),card.axis.join());
  assert.equal(card.brief.approved,false);
  assert.equal(card.brief.status,'sample');
  assert.equal(card.brief.proposal.join(),expected.proposal);
  assert.equal(card.brief.structureTier,expected.structure);
  assert.equal(card.brief.visualTier,expected.visual);
  assert.equal(card.pillars.length,id==='drive'?2:3);
  assert(Object.isFrozen(card.brief));
  assert(cut && cut.join>0 && cut.frames.length>cut.join);
  assert.equal(cut.frames[cut.join].action.outcomeId,book.byId.get(id).outcome);
  assert.equal(cut.frames[cut.join].action.routeId,id);
  assert.equal(A.joins.byId(id).approved,false);
  const legacy=[...A.accents.layers(id),...expected.kit.layers,...A.joins.byId(id).fx].map(l=>l.id);
  legacy.push('echo','camera');
  for(const key of legacy)assert(list.some(l=>l.id===key),id+' lost '+key);
  if(id==='rising')assert(list.length>=legacy.length+3,'wind gather, wrap and updraft layers');
}

// Blank field setup is allowed. A rehearsal must work without playing a physical prefix.
const create=A.create;
A.create=options=>{
  const game=create(options);
  for(const key of ['press','offer','step'])game[key]=()=>assert.fail('rehearsal called game.'+key);
  return game;
};
assert.equal(A.Hz,120);
function checkSequence(id,expected,cut){
  const {frames,timeline,join,contact,peak,config,beats,inputs}=cut;
  assert.equal(config.guided,true);
  assert.deepEqual([join,contact,peak,frames.length-1],[expected.join,expected.contact,expected.peak,expected.end],id);
  assert.equal(inputs.map(i=>i.key+'@'+i.at).join(),expected.inputs,id);
  assert(beats.length && [...beats,...inputs].every(b=>Number.isInteger(b.at) && frames[b.at] && b.label));
  assert.equal(timeline[0],0);
  assert.equal(timeline.at(-1),expected.end);
  for(let i=1;i<timeline.length;i++){
    const t=timeline[i],previous=timeline[i-1];
    assert(t===previous+1 || (t===previous && t===contact),id+' timeline '+i);
  }
  const first=frames[0],target=first.targets[0];
  assert.equal(first.map.id,'city-07');
  assert.deepEqual([first.player.x,first.player.y,target.x,target.y],[360,232,458,232]);
  for(const [t,{sequence:q,player:p,targets,action:a}] of frames.entries()){
    assert.deepEqual([q.id,q.t,q.contact,q.peak],[id,t,contact,peak]);
    assert(q.phase && p.x>=350 && p.x<=530 && p.z>=0);
    assert.equal(targets.length,1);
    assert.equal(targets[0].id,target.id);
    if(id==='orb')assert.equal(a,null);
    else if(t<join)assert(!a || a.outcomeId==='rush');
    if(a?.confirmedTargets?.length){
      assert(t>=contact && contact>=0,id+' premature hit at '+t);
      assert.deepEqual([...a.confirmedTargets],[target.id]);
    }
    if(id!=='orb' && contact>=0 && t>=join && t<=contact){
      assert.equal(a.routeId,id);
      assert(Number.isInteger(a.castId));
      assert.equal(a.motionId,book.byId.get(id).motionId);
      if(t===join)assert.equal(a.age,1);
      if(t===contact){
        assert.equal(a.age,A.motionById(a.motionId).wind+1);
        assert.deepEqual([...a.confirmedTargets],[target.id]);
      }
    }
  }
  if(id==='rising')assert(frames[contact].player.z>0 && frames[127].player.z>frames[contact].player.z && frames[158].player.z===0);
  if(id==='falling')assert(frames[46].player.z>frames[contact-1].player.z && frames[contact-1].player.z>0 && frames[contact].player.z===0);
  if(id==='drive'||id==='orb')assert(frames.every(f=>f.player.z===0));
  const last=frames.at(-1);
  assert.equal(last.action,null);
  assert.equal(last.player.z,0);
  assert(Math.hypot(last.player.vx,last.player.vy,last.player.vz)<.1,id+' failed to settle');
}

function checkThrow({frames,beats,contact,peak}){
  const {release}=studies.orb;
  assert(beats.some(b=>b.at===release));
  const base=frames[0].targets[0];
  const ball=t=>frames[t].sequence.projectile;
  const palm=t=>A.performance.hand(frames[t].player,frames[t].sequence);
  for(const [t,state] of frames.entries()){
    const p=ball(t),target=state.targets[0];
    assert(Number.isFinite(p.x) && Number.isFinite(p.y));
    assert.equal(p.release,release);
    assert(!state.fx.some(f=>f.type==='impact'),'orb leaked a generic hit cue');
    if(t<=release)assert.deepEqual([p.x,p.y],[palm(t).x,palm(t).y]);
    if(t<contact)assert.deepEqual([target.x,target.z,target.flash],[base.x,0,0]);
    if(t<release)assert.equal(p.phase,'held');
    if(t>=release && t<contact)assert.equal(p.phase,'flight');
    if(t>release && t<=contact){
      const prev=ball(t-1);
      assert(p.x>prev.x && p.x-prev.x<5,'orb must travel continuously');
      const u=(p.x-ball(release).x)/(ball(contact).x-ball(release).x);
      const direct=ball(release).y+(ball(contact).y-ball(release).y)*u;
      assert(Math.abs(p.y-direct)<.5,'orb lifted away from the direct wind path');
      assert.deepEqual([...p.trail[0]],[prev.x,prev.y]);
    }
  }
  const mid=(release+contact)/2;
  assert(ball(mid).x-palm(mid).x>20,'sphere still attached to the hand');
  assert(Math.abs(ball(contact).y-ball(release).y)<2);
  assert(ball(release+5).x-ball(release).x>18,'missing initial wind impulse');
  assert(ball(contact).x-ball(release).x>68);
  assert(frames[release+3].player.x-frames[release+13].player.x>=7,'missing grounded recoil');
  assert.deepEqual([ball(contact).x,ball(contact).y],[base.x-base.r,base.y-21]);
  assert.equal(ball(contact).phase,'impact');
  assert(frames[contact].targets[0].flash>0);
  assert(frames[peak].targets[0].x>base.x && frames[peak].targets[0].z>0);
  assert.equal(ball(frames.length-1).phase,'spent');
  assert.equal(frames.at(-1).targets[0].z,0);
}

// Capture the actual integer paint spans of one wind layer. Exclude the
// gradient pools so a moving halo cannot pass for a travelling silhouette.
function windPixels(state,pass){
  const pixels=new Set(),stack=[];
  const brush={
    x:0,y:0,globalAlpha:1,
    save(){stack.push([this.x,this.y,this.globalAlpha,this.fillStyle]);},
    restore(){[this.x,this.y,this.globalAlpha,this.fillStyle]=stack.pop();},
    translate(x,y){this.x+=x;this.y+=y;},
    beginPath(){},fill(){},createRadialGradient(){return {addColorStop(){}};},
    rect(x,y,w,h){
      if(typeof this.fillStyle!=='string' || this.globalAlpha<.04)return;
      assert([x,y,w,h].every(Number.isInteger));
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)pixels.add((this.y+y+j)*800+this.x+x+i);
    },
    fillRect(...args){this.rect(...args);}
  };
  for(const name of pass?[pass]:['behind','front'])A.wind[name](brush,state.player,state);
  assert.equal(stack.length,0);
  return pixels;
}
function checkWind(id,cut){
  const {frames,contact,peak}=cut;
  const isolate=key=>D.apply(id,{effects:key?[key]:[]});
  const pixels=t=>windPixels(frames[t]);
  isolate();
  assert(frames.every(f=>!windPixels(f).size),id+' wind leaked through bare mode');
  for(const layer of A.wind.layers(id)){
    isolate(layer.id);
    const t=A.wind.beats(id)[layer.id];
    assert(pixels(t).size>10,layer.id+' missing from its own solo beat');
    assert.equal(pixels(frames.length-1).size,0);
  }
  if(id==='orb'){
    isolate('wind-orb');
    for(const t of [64,86,97,contact]){
      const {x,y}=frames[t].sequence.projectile;
      assert(pixels(t).has(Math.round(y)*800+Math.round(x)),'wind core left its path');
    }
    isolate('wind-burst');
    assert.equal(pixels(contact-1).size,0);
    assert(pixels(peak).size>pixels(contact).size);
    isolate('wind-eddy');
    assert.equal(pixels(contact).size,0);
    const early=pixels(contact+7),late=pixels(contact+21),dying=pixels(contact+33);
    const leading=points=>Math.max(...Array.from(points,x=>x%800));
    assert(leading(late)>leading(early)+12,'the shed air must travel past the dummy');
    assert(dying.size>0 && dying.size<late.size,'the last wisps should dissipate');
    assert.equal(pixels(contact+42).size,0);
  }else if(id==='rising'){
    isolate('wind-wrap');
    for(const pass of ['behind','front'])assert(windPixels(frames[85],pass).size>30);
    isolate('wind-fist'); // Persisted ID now selects the moving vortex.
    const extent=t=>{
      const ys=Array.from(pixels(t),pixel=>Math.floor(pixel/800));
      assert(ys.length>40);
      return {top:Math.min(...ys),base:Math.max(...ys),area:ys.length};
    };
    const first=extent(contact),burst=extent(peak),wake=extent(peak+12);
    assert(first.top-burst.top>40 && burst.area>first.area*2,'missing upward pressure front');
    assert(burst.base-wake.base>35 && wake.area<burst.area,'wake failed to lift and drain');
    assert(burst.top>103 && burst.base<291,'wind outside the review crop');
  }
  D.apply(id,null);
}
// Protect the original 11 decisions, 15 recipes and 12 singles in order.
// Preserve the admission order across batches, including both mixed source groups.
const original={
  decisions:['rising','falling','drive','orb','briar','thunder','tide','strata','metal','cinder','windstep'],
  combos:['rising','falling','drive','briar','thunder','tide','strata','metal','metalstrike','metalcut',
    'cinder','cinderjump','cinderstrike','cinderdash','windstep'],
  singles:['quake','windpunch','orb','briarbind','thunderseed','thunderfall','tidecall','stratalift',
    'stratabreak','metalform','cindercoat','windstepbase']
};
const approved=new Map(A.artLibrary.map(row=>[row.id,row]));
assert.equal(approved.size,A.artLibrary.length,'duplicate visual approval');
assert.equal(approved.size,27);
assert.deepEqual([...approved.keys()],[...original.decisions,'reed','wake','thorn','pulse','kiln','fault','crag','stormorb','rootrun','lance','vault','edgecall','geyser','breaker','updraft','emberstock']);
assert.deepEqual([...A.skillLibrary.errors],[]);
const routes=[...approved.values()].filter(r=>r.kind==='combo').flatMap(r=>[r,...r.combos||[]]);
const singles=[...approved.values()].flatMap(r=>[...r.abilities]);
assert.equal(new Set(routes.map(r=>r.id)).size,23);
assert.equal(new Set(singles.map(r=>r.id)).size,20);
assert.deepEqual(routes.map(r=>r.id),[...original.combos,'wake','thorn','pulse','crag','rootrun','vault','breaker','updraft']);
assert.deepEqual(singles.map(r=>r.id),[...original.singles,'reed','kiln','fault','stormorb','lance','edgecall','geyser','emberstock']);
assert.deepEqual(Array.from(A.skillLibrary.combos,c=>c.id),routes.map(r=>r.id));
assert.deepEqual(Array.from(A.skillLibrary.abilities,a=>a.id),singles.map(a=>a.id));
for(const id of Object.keys(studies))assert(approved.has(id),id+' missing from the library');
const scripts=Array.from(index.matchAll(/<script src="([^"]+)"/g),m=>'Arena/'+m[1]);
const performances=new Set();
for(const row of approved.values()){
  assert(row.approved && row.scope==='visual' && row.status==='approved',row.id);
  for(const file of [row.source,...row.dependencies]){
    assert.equal(scripts.filter(src=>src===file).length,1,row.id+' needs one copy of '+file);
  }
  performances.add(row.id);
  for(const {id,tier,finish} of row.abilities){
    const single=A.skillLibrary.ability(id);
    assert.deepEqual([single.ownerId,single.studyId,single.tier,single.acceptedRevision],
      [row.id,finish?row.id:id,tier,row.acceptedRevision],id+' learned source');
  }
  if(row.kind==='combo')for(const {id,title,path,tier} of [row,...row.combos||[]]){
    const combo=A.skillLibrary.combo(id);
    assert.deepEqual([combo.ownerId,combo.studyId,combo.title,combo.tier,combo.acceptedRevision,...combo.path],
      [row.id,id,title,tier,row.acceptedRevision,...path],id+' playable recipe');
    if(id!==row.id)assert(row.linked.includes(id),id+' missing linked combo');
  }
  for(const {single,ability} of A.arts[row.id]?.inputSources||[]){
    if(single && row.kind==='single')assert.equal(single,row.id,row.id+' must bind its own single');
    else if(single)assert(row.linked?.includes(single),row.id+' missing linked single '+single);
    if(ability){
      // An external single keeps its own source, including a finisher such as quake.
      const base=A.skillLibrary.ability(ability);
      assert(base && !base.trial && approved.has(base.ownerId) && base.ownerId!==row.id,
        row.id+' needs an independently approved source for '+ability);
      assert.equal(base.element,row.element,row.id+' borrows a different element');
      assert(base.tier<=row.tier && row.dependencies.includes(base.source) && !row.linked?.includes(ability),
        row.id+' invalid borrowed single '+ability);
    }
  }
  assert.equal(new Set(row.linked).size,row.linked?.length||0,row.id+' duplicate linked study');
  for(const child of row.linked||[]){
    assert(!approved.has(child) && !performances.has(child),child+' has multiple decisions');
    assert.equal(A.arts[child]?.parent,row.id,child+' has the wrong parent');
    performances.add(child);
  }
}
assert.equal(performances.size,41,'27 decisions and 14 linked studies');
let frameCount=0;
for(const id of performances){
  const expected=Object.hasOwn(studies,id)?studies[id]:undefined;
  const cut=A.rehearsal(id),list=D.layers(id),initial=D.read(id);
  assert(cut?.frames.length && list.length,id+' has no playable layers');
  const normal=A.rehearsal(id,{focus:false}), triple=cut.inputs.length===3;
  assert.deepEqual(cut.inputs,normal.inputs);
  assert.deepEqual(cut.beats,normal.beats);
  if(!triple){
    assert.deepEqual(cut.timeline,normal.timeline,id+' short rehearsal stretched');
    assert.deepEqual(cut.frames,normal.frames,id+' short rehearsal slowed');
  }
  for(const [t,f] of cut.frames.entries()){
    const pending=triple && t>=cut.inputs[1].at && t<cut.inputs[2].at;
    if(!pending)assert.equal(f.sequence.worldRate,1,id+' frame '+t);
    assert.equal(f.sequence.phase,normal.frames[t].sequence.phase);
  }
  const hold=clock=>clock.timeline.filter(t=>t===clock.contact).length;
  assert.equal(hold(cut),hold(normal),id+' changed contact hold');
  if(expected)checkSequence(id,expected,cut);
  else {
    const report=A.artInputs.inspect(id);
    assert.equal(report.status,'complete',id+' '+report.issues.join(' / '));
    const row=approved.get(id),art=A.arts[id];
    if(row){
      assert.deepEqual([art.title,art.element,art.tier,art.kind],[row.title,row.element,row.tier,row.kind],id);
      assert.deepEqual(Array.from(report.rows,r=>r.abilityId),[...row.path],id+' review input order');
    }
  }
  if(id==='orb'){
    assert(list.length>=6,'standalone gather, flight, impact and trailing eddies');
    checkThrow(cut);
  }
  else if(expected)checkDesign(id,expected,cut,list);
  assert.equal(new Set(list.map(l=>l.id)).size,list.length);
  assert.equal(initial.effects.length,list.length);
  const fixed=JSON.stringify(cut);
  if(id==='rising' || id==='orb')checkWind(id,cut);
  const draw=state=>{A.draw(canvas,{state,config:cut.config,reviewId:id});assert.equal(depth,0);};
  cut.frames.forEach(draw);
  frameCount+=cut.frames.length;
  D.apply(id,{effects:[]});
  assert.equal(D.read(id).effects.length,0);
  if(expected?.kit)assert.equal(A.joins.read(id).effects.length,0);
  draw(cut.frames[cut.join]);
  draw(cut.frames[cut.peak]);
  const beats=A.wind.beats?.(id);
  for(const l of list){
    const solo=D.apply(id,{effects:[l.id,'unknown']});
    assert.equal(solo.effects.join(),l.id);
    solo.effects.length=0;
    assert.equal(D.read(id).effects[0],l.id);
    draw(cut.frames[cut.contact>=0?cut.contact:cut.peak]);
    if(beats?.[l.id]!=null)draw(cut.frames[beats[l.id]]);
    layers++;
  }
  assert.deepEqual(D.apply(id,null),initial);
  assert(fixed===JSON.stringify(cut),id+' modified during rendering');
  assert(fixed===JSON.stringify(A.sequence.cut(id)),id+' differs from a clean sequence');
}
A.create=create;
assert.equal(pre,JSON.stringify(live.state));
assert.equal(tape,JSON.stringify(live.tape()));
assert.equal(catalog,JSON.stringify(A.catalog));
assert.deepEqual(writes,[]);
assert(commands>1000);
console.log('Arena art review OK · '+approved.size+' approved · '+(performances.size-approved.size)+' linked · '+frameCount+' frames · '+layers+' layer controls · unchanged scene, tape, catalog and storage');
