// node Arena/vault-motion-test.cjs — page scripts only, no DOM or host.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {page,loadLive}=require('./fixture-catalog.cjs');
const adapter='core/vault-motion.js', at=page.indexOf(adapter), revisions=page.indexOf('core/revisions.js');
assert(revisions>=0 && at>revisions && at<page.findIndex(file=>file.startsWith('ui/')));
assert.equal(page.lastIndexOf(adapter),at);

// Keep a control in a separate VM. Run the same inputs there with the
// diagnostic script omitted, down to the first action under free control.
function control(){
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for(const file of page){
    if(file.startsWith('ui/'))break;
    if(file!==adapter)vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),ctx,{filename:file,timeout:3000});
  }
  return ctx.Arena;
}
const A=loadLive(),base=control(),V=A.vaultMotion,art=A.arts.vault,{study,plan}=art;
const initial=JSON.stringify(art);
const rows=V.inspect();
assert(Object.isFrozen(V) && Object.isFrozen(rows) && Object.isFrozen(rows[0].variants[0]));
assert.deepEqual(Array.from(rows,r=>[r.group,r.at,r.until]),[
  [1,39,48],[2,64,67],[3,84,88],[4,105,108],[5,126,129],[6,139,142],[7,164,168]
]);
assert.deepEqual(Array.from(plan.contact.zones,z=>[z.group,z.at,z.until,z.anchor,z.reach]),[
  [1,39,44,39,22],[1,45,48,45,30],[2,64,67,64,31],[3,84,88,84,32],
  [4,105,108,105,32],[5,126,129,126,33],[6,139,142,139,33],[7,164,168,164,34]
]);
assert.deepEqual([study.join,study.contact,study.peak,study.hold,study.fade,
  A.practice.releaseFrame('vault',study),study.end],[38,39,164,2,170,171,223]);
assert.equal(A.practice.skillSignature('skill.vault'),'13469-1a379026');
assert.deepEqual(Array.from(A.artInputs.inspect('vault').rows,r=>r.abilityId),['dash','attack','jump']);
const kinds=[
  ['left-body','right-uppercut','left-air-kick','right-straight','left-snap-kick','right-uppercut','left-cross'],
  ['left-body','right-low-kick','left-overhand','right-straight','left-hook','right-uppercut','left-thrust-kick'],
  ['left-body','right-uppercut','left-air-kick','right-straight','left-hook','right-uppercut','left-thrust-kick'],
  ['left-body','right-low-kick','left-overhand','right-step-kick','left-hook','right-uppercut','left-cross']
];
const marks=[
  [445,470,492,522,540,557,582],[447,468,496,522,542,560,583],
  [444,466,492,521,541,557,580],[446,469,498,521,542,558,584]
];
for(const row of rows){
  assert.equal(row.variants.length,4);
  for(const [index,variant] of row.variants.entries()){
    const kind=kinds[index][row.group-1],slot=kind.endsWith('kick') ? 'M-0007' :
      kind.endsWith('uppercut') ? 'M-0011' : ['left-hook','left-overhand'].includes(kind) ? null : 'M-0006';
    assert.deepEqual({...variant},{index,kind,slot});
  }
}

// Read the contact socket used by the actual painter without exporting its
// private cuts, parsing the source, or using the adapter's reach rule.
const canvas={globalAlpha:1,beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}};
const performance=A.performance,trace=[];
function checkSocket({index,t,joint,group,root}){
  const player={x:root.x,y:232,z:root.z},target={id:'probe',x:root.x+24,y:232,z:0};
  const hit={...target,targetId:target.id,group,at:t};
  const sequence={id:'vault',live:true,committed:true,variant:index,t,dx:1,dy:0,hits:[hit]};
  trace.length=0;
  art.draw(canvas,player,{sequence,targets:[target]},true,key=>key==='vault-break'||key==='vault-finish');
  assert.deepEqual(trace,[joint],'paint socket '+index+'/'+t);
}
let contacts=0;
try{
  A.performance={...performance,joints(...args){
    return new Proxy(performance.joints(...args),{get(o,key){trace.push(key);return o[key];}});
  }};
  for(const index of kinds.keys()){
    assert.deepEqual([45,64,84,105,126,139,164].map(t=>V.sample(index,t).root.x),marks[index]);
    const sockets=[];
    for(let t=0;t<=study.end;t++){
      const frame=V.sample(index,t), {channels,body,root,window,joint,kind,slot}=frame;
      const seq={id:'vault',variant:index,t}, projected=performance.joints({x:0,y:0,z:0},seq);
      assert.equal(channels.length,21);
      assert.deepEqual(channels,performance.frame(null,seq).q);
      for(const part of ['rh','lh','rf','lf']){
        const [across,forward,height]=body[part].end;
        assert.equal(projected[part].x,forward);
        assert.equal(projected[part].y,.53*across-height);
      }
      const shared=A.sequence.rootAt(study,t);
      assert.equal(root.x,A.sequence.strideAt(study,index,t));
      assert.equal(root.offset,root.x-shared.x);
      assert.equal(root.z,shared.z);
      if(t<=study.join)assert.equal(root.offset,0);
      assert.equal(frame.beat,study.beats.findLast(([start])=>start<=t)[1]);
      const zone=plan.contact.zones.find(z=>t>=z.at && t<=z.until);
      if(!zone){
        assert.deepEqual([frame.group,window,joint,kind,slot],[null,null,null,null,null]);
        assert.notEqual(frame.phase,'contact');
        continue;
      }
      const {group,at,until,anchor,reach}=zone;
      assert.deepEqual({...window},{at,until,anchor,reach});
      assert.equal(frame.group,group);
      assert.equal(frame.phase,'contact');
      assert.deepEqual({index,kind,slot},{...rows[group-1].variants[index]});
      checkSocket(frame);
      sockets[group-1]=joint;
      contacts++;
    }
    assert.equal(sockets.filter(key=>key.endsWith('h')).length,5);
    assert.equal(sockets.filter(key=>key.endsWith('f')).length,2);
    assert.deepEqual([37,38,39,49,168,169,171,172,223].map(t=>V.sample(index,t).phase),
      ['opening','commit','contact','transfer','contact','recover','release','tail','tail']);
  }
}finally{A.performance=performance;}
assert.equal(contacts,144);
assert(Object.isFrozen(V.sample(3,105).body.rf.end));
for(const args of [[-1,0],[4,0],[.5,0],[0,-1],[0,224],[0,1.5]])assert.throws(()=>V.sample(...args),/Invalid vault/);
assert.equal(JSON.stringify(art),initial);
assert.equal(Object.isFrozen(study),Object.isFrozen(base.arts.vault.study));
assert.equal(Object.isFrozen(plan.contact.zones[0]),Object.isFrozen(base.arts.vault.plan.contact.zones[0]));

// The summary follows data changes in this disposable scope, including a
// reordered set of builders. Restore the original before exercising play.
try{
  const zones=plan.contact.zones.map(z=>({...z}));
  zones[0].at=40;
  zones.at(-1).until=167;
  A.arts.vault={...art,variantPoses:art.variantPoses.toReversed(),study:{...study,strides:study.strides.toReversed()},
    plan:{...plan,contact:{...plan.contact,zones}}};
  const changed=V.inspect();
  assert.deepEqual([changed[0].at,changed.at(-1).until],[40,167]);
  assert.deepEqual(Array.from(changed,row=>row.variants[0].kind),kinds[3]);
}finally{A.arts.vault=art;}
assert.deepEqual(V.inspect(),rows);

// Select every variant via ordinary casts. The flank takes the forearm at
// 39. The centre takes the fist at 45 after an opening contact. Both use a
// single first group and all six follow-ups, with the same release boundary.
function start(arena,punches,sign){
  const g=arena.create({mapId:'open-lane',seed:17,config:{mode:'free',guided:true,tier:3,focus:false,
    slots:['dash','attack','jump'],weights:{rush:100,slide:0,punch:100,kick:0,sweep:0}}});
  const {targets,player:p}=g.state;
  for(const target of [...targets])assert(g.remove(target.id));
  if(sign<0){g.move(1,0);g.step(180);g.move(0,0);g.step(8);}
  for(let i=0;i<punches;i++){assert(g.press(1));g.step(70);}
  assert(g.place(p.x+sign*120,p.y+(sign>0?23:0)));
  g.move(sign,0);
  for(const slot of [0,1,2])assert(g.press(slot));
  g.move(0,0);
  return g;
}
for(const [index,punches] of [10,0,5,1].entries())for(const sign of [1,-1]){
  const g=start(A,punches,sign),other=start(base,punches,sign),s=g.state,x=s.player.x;
  const same=()=>assert.equal(JSON.stringify(s),JSON.stringify(other.state),'adapter changed play at '+s.tick);
  const step=()=>{g.step();other.step();same();};
  for(let i=0;i<260 && s.sequence?.t!==171;i++){
    step();
    const q=s.sequence;
    if(!q || q.t<study.join)continue;
    const m=V.sample(index,q.t);
    assert.equal(q.variant,index);
    assert.equal(s.shape?.group??null,m.group);
    if(m.window){
      const anchor=A.direction.space(s.player,q).root(m.window.anchor);
      assert.deepEqual([s.shape.x,s.shape.y,s.shape.reach,s.shape.width],[anchor.x,anchor.y,m.window.reach,24]);
    }
    assert.deepEqual(A.bodyMotion.read(s).pose.q,m.channels);
    assert(Math.abs((s.player.x-x)*sign-(m.root.x-study.x[0][1]))<1e-7);
    assert.equal(s.player.z,m.root.z);
  }
  assert.equal(s.sequence?.t,171);
  assert.deepEqual(Array.from(s.sequence.hits,h=>[h.group,h.at]),
    [[1,sign>0?39:45],[2,64],[3,84],[4,105],[5,126],[6,139],[7,164]]);
  step();
  assert(!s.practiceCast && s.tails[0].sequence.detached);
  assert.equal(s.tails[0].sequence.t,172);
  assert(g.press(2) && other.press(2));step();
  assert.deepEqual([s.action.abilityId,s.action.age,s.tails[0].sequence.t],['jump',1,173]);
  assert.equal(JSON.stringify(g.tape()),JSON.stringify(other.tape()));
}
console.log('Vault motion: 4 variants, 7 groups, 8 windows, 144 socket checks, 8 mirrored street comparisons passed.');
