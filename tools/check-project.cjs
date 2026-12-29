/* Repository structure, Arena integration and archived smoke checks.
   Story decisions remain with the creator and designated readers. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {checkCampaign,checkArenaStory}=require('./check-alignment.cjs');
const guide=require('./guide.cjs');
const vm=require('node:vm');
const root=path.dirname(__dirname);
const local=f=>path.join(root,f);
const read=f=>fs.readFileSync(local(f),'utf8').replace(/^\uFEFF/,'');
const json=f=>JSON.parse(read(f));
const manifest=json('workspaces.json'),profile=process.argv[2]||'full';
assert.equal(manifest.schema,'zombie-workspaces/1');
assert(Object.hasOwn(manifest.profiles,profile),'Use full, studio or engine');
const complete=profile==='full';
// A missing document or an unfinished rehearsal should not hide regressions
// in independent workspaces. Every failed check still fails the command.
const failures=[];
function audit(label,check){
  try{check();}
  catch(error){
    failures.push(label);
    const reason=error.code==='ERR_ASSERTION' ? error.message :
      (Number.isInteger(error.status) ? 'exit '+error.status : error.stack);
    console.error('FAILED',label,reason);
  }
}
const names=new Map();
function checkFile(file,from){
  const parts=file.replace(/\/$/,'').split('/');
  let dir=root;
  for(const part of parts){
    if(!names.has(dir))names.set(dir,new Set(fs.readdirSync(dir)));
    assert(part!=='.'&&part!=='..'&&names.get(dir).has(part),from+' → missing or incorrectly cased '+file);
    dir=path.join(dir,part);
  }
  return dir;
}
function* docs(dir){
  for(const f of fs.readdirSync(local(dir),{withFileTypes:true})){
    if(f.name.startsWith('.')||['WorkspaceData','node_modules','Local','.venv','vendor'].includes(f.name))continue;
    const n=path.posix.join(dir,f.name);
    if(f.isDirectory())yield*docs(n);
    else if(f.name.endsWith('.md'))yield n;
  }
}
const supported=(name,f)=>name==='full'||!f.includes('/')||manifest.profiles[name].folders.some(d=>
  f.startsWith(d+'/')||d===f||d.startsWith(path.posix.dirname(f)+'/'));
let tasks=0,links=0;
for(const [key,t] of Object.entries(manifest.tasks)){
  assert(Object.hasOwn(manifest.profiles,t.profile),key+' has an unknown profile');
  const paths=[t.entry,...t.requires];
  if(!t.edit.includes('*'))paths.push(t.edit);
  for(const f of paths)assert(supported(t.profile,f),key+' requires a missing directory for '+f);
  if(!complete&&t.profile!==profile&&!(profile==='studio'&&t.profile==='engine'))continue;
  const role=guide.role(key);
  assert(role.handoff?.trim()&&role.checks.length,key+' needs a handoff and checks');
  assert.deepEqual(role.missing,[],key+' guide references missing files');
  for(const f of paths)checkFile(f,key);
  tasks++;
}
for(const [id,p] of Object.entries(manifest.profiles)){
  if(id==='full')continue;
  assert(read('CONTRIBUTING.md').includes('git sparse-checkout set --cone '+p.folders.join(' ')),id+' checkout instructions differ from workspaces.json');
  if(complete||profile===id)for(const f of p.folders)checkFile(f,'profile '+id);
}
if(complete){
  for(const f of docs('')){
    const text=read(f).replace(/^```[^\n]*\n[\s\S]*?^```/gm,'');
    for(const m of text.matchAll(/\]\(([^)\n]+)\)/g)){
      let target=m[1].split('#')[0];
      if(!target||/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target))continue;
      target=path.posix.normalize(path.posix.join(path.posix.dirname(f),decodeURIComponent(target)));
      if(f==='AGENTS.md'&&['WorkspaceData/Publish/README.md','WorkspaceData/ArenaQA/HighConcurrency.md'].includes(target))continue;
      audit(f+' → '+target,()=>{checkFile(target,f);links++;});
    }
  }
  for(const f of ['.github/ISSUE_TEMPLATE/skill.yml','.github/ISSUE_TEMPLATE/story.yml','.github/ISSUE_TEMPLATE/feedback.yml']){
    checkFile(f,'Issue form');assert(read('README.md').includes('template='+path.basename(f)),'Missing issue entry '+f);
  }
  const legacy=json('Workbench/library/catalog.json');
  for(const [file,,,needs] of legacy.modules)for(const part of [file,...needs])checkFile('Lab/'+part,'legacy registry');
  for(const file of legacy.catalogs)checkFile(file,'legacy sources');
  for(const ref of legacy.references)assert(read(ref[3]).includes(ref[4]),'Check historical reference '+ref[0]);
  console.log('Local Markdown links:',links,'Legacy modules:',legacy.modules.length,'References:',legacy.references.length);
  audit('Story atlas and anchors',checkStory);
}
audit('Campaign layers',()=>checkCampaign(json('Story/GameSystems/Campaign/layers.json'),
  json('Story/Contracts/campaign-contracts.schema.json').$defs,complete?json('Story/MapEngine/Atlas.json'):null));
audit('Arena bundle',checkArena);
if(complete)audit('Research navigation',()=>execFileSync(process.execPath,['tools/research-paths.cjs'],
  {cwd:root,stdio:'inherit',windowsHide:true,timeout:30000}));
audit('Archived runtime',checkRuntime);
if(failures.length){
  console.error('Failed checks ('+failures.length+'):',failures.join(', '));
  process.exitCode=1;
}

function checkRuntime(){
  const runtime=require('../Kinetics/runtime.cjs');
  const {simulation,catalog,field}=runtime.engine();
  const scenes=field.compile(require('../Kinetics/field-files.cjs').scan(root));
  for(const {id} of scenes.maps){
    const scene=field.resolve(scenes,id);
    const trial=simulation.create({scene});
    assert.deepEqual(trial.w.targets.map(t=>t.entityId),scene.entities.map(t=>t.id),id);
  }
  console.log('Field:',scenes.maps.length,'layouts,',scenes.enemies.length,'enemy prototypes');
  const g=simulation.create({catalog,seed:713});
  simulation.step(g,{edges:[{slot:1}]});
  assert.equal(g.stats.actions,1);
  const bundle=runtime.bundle(root);
  console.log('Workspace:',profile,'tasks:',tasks,'archived Kinetics bundle:',bundle.revision,'headless input OK');
}

function checkArena(){
  const {play,engine}=manifest.tasks;
  assert.equal(play.entry,'Arena/index.html');
  assert.match(read('Skills/Open.cmd'),/Arena[\\/]desktop\.cjs/i,'Windows launcher must open Arena');
  const declared=new Set([...play.requires,...engine.requires].filter(file=>
    /\.(?:js|css)$/.test(file)&&file!=='Arena/desktop-client.js'));
  const {readField,readRouteBatch,bundle}=require('../Arena/runtime.cjs');
  const field=readField(root),{routes,sources}=readRouteBatch(root);
  assert.equal(routes.length,sources.length,'Every route needs a source file');
  const order=engine.requires.filter(f=>f.endsWith('.js')&&f!=='Arena/desktop-client.js')
    .concat(play.requires.filter(f=>f.startsWith('Arena/ui/')&&f.endsWith('.js')));
  const scripts=[];
  // Load in page order with the actual desktop sources. A friendly fallback in
  // the player must still fail a submission if a map or route was rejected.
  const ctx=vm.createContext({ARENA_FIELD:field,ARENA_ROUTES:routes,ARENA_ROUTE_SOURCES:sources,structuredClone});
  for(const [,src] of read(play.entry).matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/gi)){
    const file=path.posix.join('Arena',src);
    assert(declared.delete(file),'Duplicate or undeclared Arena dependency: '+file);
    checkFile(file,play.entry);
    if(!file.endsWith('.js'))continue;
    scripts.push(file);
  }
  assert.equal(declared.size,0,'Missing from Arena/index.html: '+[...declared].join(', '));
  assert.deepEqual(scripts,order,'Arena script order differs from engine and play requirements');
  // The first code block lists the shared runtime. [UI] stands for the
  // browser-specific panel list, already checked against the play role.
  const documented=read('Arena/INTERFACE.md').split('```')[1].split(/\r?\n/).filter(s=>s.endsWith('.js'));
  const documentedPaths=scripts.filter(f=>!f.startsWith('Arena/ui/'));
  assert.deepEqual(documented.map(s=>path.posix.join('Arena',s)),documentedPaths,'Check the load order in Arena/INTERFACE.md');
  assert.equal(scripts.at(-1),'Arena/ui/arena.js','Load the shell after its panels');
  // Register the real panels in page order. Only the final shell needs a DOM.
  ctx.window=ctx;
  for(const file of scripts){
    const script=new vm.Script(read(file),{filename:file});
    if(file!==scripts.at(-1))script.runInContext(ctx,{timeout:3000});
  }
  const api=ctx.Arena;
  assert(!api.fieldError,api.fieldError);
  assert(!api.routeError,api.routeError);
  assert.equal(api.maps.length,field.maps.length);
  assert.equal(api.catalog.routes.filter(r=>r.extension).length,routes.length);
  const menu=ctx.ArenaRecipes();
  assert.equal(menu.byId.size,api.catalog.routes.length,'The menu must index every recipe');
  for(const row of api.catalog.routes)assert.equal(menu.byId.get(row.id)?.route,row,row.id+' menu binding');
  checkSamples(api,routes,sources);
  audit('Contributor move lookup',()=>{
    const board=guide.intent(api);
    assert(board?.length&&guide.intent(api,['common']).length===1,'Missing shared creator impressions');
    for(const row of board){
      const d=api.tierGuide.disciplines.find(d=>d.id===row.id);
      if(d)assert.deepEqual(guide.intent(api,[d.storyId]).find(item=>item.id===row.id),row,'Missing element notes for '+row.id);
    }
    const basics=guide.bases(api);
    assert.equal(basics.map(b=>b.id).join(','),[...api.catalog.abilities.filter(a=>a.kind==='body'),
      ...api.skillLibrary.abilities].map(a=>a.id).join(','),'Expected physical and admitted elemental bases');
    for(const b of basics){
      checkFile(b.source,'base '+b.id);
      if(b.pillar)assert(b.branches.length&&b.branches.every(r=>r.motion),'Missing motion for '+b.id);
      else {
        const eligible=t=>guide.bases(api,[b.element,'K'+t]).some(row=>row.id===b.id);
        assert(eligible(b.tier)&&(!b.tier||!eligible(b.tier-1)),'Base tier mismatch '+b.id);
      }
    }
    const rows=guide.moves(api);
    const keys=rows.map(r=>[r.status,r.group||'',r.id].join('/'));
    assert.equal(new Set(keys).size,keys.length,'Ambiguous move lookup');
    for(const row of rows){
      if(!row.errors?.length)checkFile(row.source,'guide '+row.id);
      if(row.status==='proposal')assert(!row.path,'Proposals cannot supply playable paths');
      if(row.status==='approved'||(row.status==='candidate' && row.group===row.id &&
          !row.errors?.length && api.arts[row.id]?.plan)){
        const ref=guide.example(api,row.id);
        assert(ref,'Missing example for '+row.id);
        const report=guide.checkPlan(api,ref);
        assert(report.ok,row.id+' example · '+report.errors.join(' / '));
        assert.equal(report.reference?.origin,row.status,'Wrong catalog for '+row.id);
        const source=api.arts[row.id]?.plan;
        if(source?.aim)assert.equal(ref.aim,source.aim,'Wrong aim for '+row.id);
        if(row.source.startsWith('Arena/samples/'))
          assert(manifest.tasks.effect.requires.includes(row.source),'Add '+row.source+' to the effect role');
      }
    }
    for(const item of [...api.skillLibrary.abilities,...api.skillLibrary.combos])
      assert(keys.includes('approved//'+item.id),'Missing ordinary move '+item.id);
    for(const group of api.trials.list())for(const b of group.branches)
      assert(keys.includes([group.revision?'revision':'candidate',group.id,b.id].join('/')),'Missing trial '+b.id);
  });
  audit('Story and Arena bindings',()=>checkArenaStory(api,read('Story/GameSystems/战斗与成长体系.md'),
    read('Story/GameSystems/Reference/战斗量化模型.md')));
  for(const {id} of field.maps){
    const game=api.create({mapId:id,seed:713});
    assert.equal(game.state.mapId,id);
    assert.equal(game.state.player.bodyId,'BODY-001');
    assert.equal(game.config.slots.length,3);
    assert(game.press(1),'Arena attack rejected on '+id);
    game.step();
    assert(game.state.action?.motionId,'Missing motion on '+id);
  }
  console.log('Arena bundle:',bundle(root).revision,'Field maps:',field.maps.length);
  const {abilities,motions,tags}=api.catalog;
  const singles=new Set(abilities.flatMap(a=>a.outcomes));
  console.log('Arena catalog:',abilities.length,'abilities,',singles.size,'single moves,',
    menu.builtIns.length,'built-in recipes,',routes.length+'/'+api.routeLimits.maxRoutes,'optional recipes,',
    motions.length,'motion slots,',tags.length,'tags');
  audit('Offline sandbox',()=>execFileSync(process.execPath,['tools/export-sandbox.cjs','--check'],
    {cwd:root,stdio:'inherit',windowsHide:true,timeout:30000}));
  // Each suite owns its globals and runs without starting a desktop host.
  for(const file of ['Arena/core-test.cjs','Arena/guided-test.cjs','Arena/joins-test.cjs','Arena/review-test.cjs',
    'Arena/focus-test.cjs','Arena/input-test.cjs','Arena/practice-test.cjs','Arena/seven-test.cjs',
    'Arena/library-test.cjs','Arena/slot-test.cjs','Arena/slot-ui-test.cjs','Arena/live-vfx-test.cjs','Arena/camera-test.cjs',
    'Arena/trials-test.cjs','Arena/recovery-test.cjs','Arena/body-motion-test.cjs','Arena/trial-ui-test.cjs','Arena/tail-view-test.cjs',
    'Arena/trial-delivery-test.cjs','Arena/tide-test.cjs',
    'Arena/authoring-test.cjs','Arena/revisions-test.cjs','tools/production-test.cjs',
    'Arena/vault-motion-test.cjs','tools/motion-use-test.cjs','tools/references-test.cjs','tools/reference-review-test.cjs',
    'tools/reference-cohorts-test.cjs','tools/reference-rework-test.cjs','tools/research-paths-test.cjs',
    'Arena/prefix-test.cjs','Arena/approach-test.cjs',
    'Arena/zones-test.cjs',
    'Arena/hover-test.cjs',
    'Arena/terrain-test.cjs',
    'Arena/cover-policy-test.cjs',
    'Arena/intercept-test.cjs',
    'Arena/handback-test.cjs',
    'Arena/handback-data-test.cjs',
    'Arena/trial-bases-test.cjs',
    'Arena/admission-parity-test.cjs',
    'Arena/admission-replay-test.cjs',
    'Arena/emberstock-test.cjs',
    'Arena/shelf-test.cjs','Arena/tiers-test.cjs','Arena/absorption-test.cjs',
    'Arena/builds-test.cjs','Arena/capacity-test.cjs','Arena/recording-test.cjs','Arena/desktop-test.cjs']){
    audit(file,()=>execFileSync(process.execPath,[file],{cwd:root,stdio:'inherit',windowsHide:true,timeout:60000}));
  }
}

function checkSamples({shelf,catalog,maps,builds,presets,tierGuide,absorptionProfile},routes,sources){
  assert.equal(shelf.title,'智能体实验样板');
  const ids=new Set(shelf.items.map(item=>item.id));
  assert(ids.size&&ids.size===shelf.items.length,'Empty or duplicate sample identifiers');
  const owners=new Set();
  for(const item of shelf.items){
    assert.equal(item.status,'sample',item.id);
    assert.equal(item.approved,false,item.id+' requires a separate creator decision');
    assert(item.owner&&item.upstream.length,item.id+' needs a source');
    for(const ref of item.upstream)if(supported(profile,ref.source))checkFile(ref.source,item.id);
    if(item.kind!=='field'&&!item.id.startsWith('policy:tag:')){
      assert(item.owner.startsWith('Arena/samples/'),item.id+' must be defined in Arena/samples/');
    }
    if(!owners.has(item.owner))checkFile(item.owner,item.id);
    owners.add(item.owner);
    for(const id of item.dependencies)assert(ids.has(id),item.id+' → missing sample '+id);
  }
  for(const [kind,rows] of Object.entries({ability:catalog.abilities,outcome:catalog.outcomes,
    route:catalog.routes,motion:catalog.motions,visual:catalog.visuals,bridge:catalog.bridges,
    effect:catalog.outcomes.filter(o=>o.hit),field:maps,passive:builds.registry.flat(),
    discipline:tierGuide.disciplines,policy:catalog.tags,profile:[builds.profile,absorptionProfile]})){
    for(const {id} of rows)assert(shelf.find(kind,id),'Missing sample '+kind+':'+id);
  }
  for(const [group,rows] of Object.entries(presets)){
    for(const row of rows)assert(shelf.find('preset',group+'.'+row.id),'Missing '+group+' preset '+row.id);
  }
  for(const [i,row] of routes.entries()){
    assert.match(sources[i],/^Arena\/samples\/routes\/[^/\\]+\.json$/i);
    assert.equal(shelf.find('route',row.id).owner,sources[i],row.id+' source mismatch');
  }
  const tags=new Set(catalog.tags.map(t=>t.id));
  for(const key of ['armored','metal','human','training','invulnerable','boss']){
    assert(tags.has('tag:'+key),'Missing baseline tag:'+key);
  }
  console.log('Arena samples:',ids.size,'items,',owners.size,'sources, dependency references OK');
}

function checkStory(){
  const scope='Story/',atlas=json(scope+'MapEngine/Atlas.json');
  const story=file=>read(scope+file);
  const rules=story('03_创作与游戏铁律.md');
  const ids=(list,what)=>{
    const set=new Set();
    for(const {id} of list){assert(id&&!set.has(id),'Missing or duplicate '+what+' '+id);set.add(id)}
    return set;
  };
  for(let i=1;i<=15;i++)assert(rules.includes('[RULE-'+String(i).padStart(2,'0')+']'),'Missing rule '+i);
  const loc=ids(atlas.locations,'location'),mid=ids(atlas.mid_level_maps,'map');
  const slices=ids(atlas.time_slices,'slice');
  const routes=atlas.time_slices.flatMap(s=>s.active_routes);
  ids(routes,'route');
  const events=new Set();
  for(const f of atlas.canonical_sources.filter(f=>f.startsWith('StorySkeleton/'))){
    for(const match of story(f).matchAll(/^#+\s+`(B[12]-(?:E\d+|SLOT-[\dA-Z]+))`/gm)){
      assert(!events.has(match[1]),'Duplicate story anchor '+match[1]);events.add(match[1]);
    }
  }
  for(const id of atlas.spine_alignment.ordered_spine_node_ids)assert(loc.has(id),'Unknown spine location '+id);
  for(const o of atlas.reserved_world_slots)assert(loc.has(o.location_ref),'Unknown reserved location '+o.id);
  for(const m of atlas.mid_level_maps)assert(loc.has(m.macro_anchor_id),'Unknown map anchor '+m.id);
  for(const b of atlas.module_slot_spatial_bindings){
    if(b.location_ref)assert(loc.has(b.location_ref),'Unknown slot location '+b.slot_id);
    else{
      assert(b.bound_mid_map_ids?.length,'Missing spatial binding '+b.slot_id);
      for(const id of b.bound_mid_map_ids)assert(mid.has(id),'Unknown bound map '+id);
    }
  }
  for(const s of atlas.time_slices){
    for(const k of s.player_handout_allowed_location_ids||[])assert(loc.has(k),'Unknown visible location '+k);
    for(const r of s.active_routes){
      for(const [key,val] of Object.entries(r))if(key.endsWith('_location_id'))assert(loc.has(val),r.id+' → '+val);
    }
  }
  const endings=atlas.time_slices.find(s=>s.id==='SLICE-03_ENDGAME')?.post_shot_chronicle_refs;
  const regions=atlas.macro_entities;
  for(const region of [...regions.nations_west_to_east,...regions.public_domains]){
    assert.equal(endings?.[region.id],region.worldline_file+'#T5','Missing or stale regional ending '+region.id);
  }
  const anchors=new Map();
  function walk(node){
    if(typeof node==='string'&&/^[^\s#]+\.(md|py|png|jpg)(?:#.*)?$/i.test(node)){
      const [file,fragment]=node.split('#');
      checkFile(scope+file,'Atlas');
      if(fragment && file.endsWith('.md')){
        if(!anchors.has(file))anchors.set(file,new Set(Array.from(
          story(file).matchAll(/<a\s+id=["']([^"']+)["']/gi),m=>m[1])));
        assert(anchors.get(file).has(fragment),'Atlas → missing story anchor '+node);
      }
    }
    if(!node||typeof node!=='object')return;
    for(const [key,val] of Object.entries(node)){
      if(['story_beat_refs','free_slot_ids'].includes(key))for(const id of val)assert(events.has(id),'Unknown event or slot '+id);
      walk(val);
    }
  }
  walk(atlas);
  const visuals=atlas.visual_spec_refs;
  for(const key of ['SLICE-00_PREWAR','SLICE-01_BOOK1_CULT']){
    const spec=visuals[key];assert(slices.has(key)&&spec,'Missing map assets '+key);
    const raw=fs.readFileSync(local(scope+spec.clean_base_asset));
    assert.equal(createHash('sha256').update(raw).digest('hex'),spec.clean_base_sha256.toLowerCase(),'Base image differs '+key);
    for(const n of [spec.vector_overlay_asset,spec.layered_preview_asset]){
      const file=fs.readFileSync(local(scope+n));
      assert.equal(file.toString('ascii',1,4),'PNG');
      assert.deepEqual([file.readUInt32BE(16),file.readUInt32BE(20)],visuals.master_resolution_px,n);
    }
  }
  console.log('Story',atlas.schema_version,'anchors:',events.size,'locations:',loc.size,'maps:',mid.size,'slices:',slices.size,'routes:',routes.length,'base hashes OK');
}
