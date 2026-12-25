/* Repository structure only. Narrative decisions and the independent story
   review remain with the creator and designated readers. No network or writes. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.dirname(__dirname);
const local=f=>path.join(root,f);
const read=f=>fs.readFileSync(local(f),'utf8').replace(/^\uFEFF/,'');
const json=f=>JSON.parse(read(f));
const manifest=json('workspaces.json'),profile=process.argv[2]||'full';
assert.equal(manifest.schema,'zombie-workspaces/1');
assert(Object.hasOwn(manifest.profiles,profile),'Use full, studio or engine');
const complete=profile==='full',folders=manifest.profiles[profile].folders;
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
      if(f==='AGENTS.md'&&target==='WorkspaceData/Publish/README.md')continue;
      checkFile(target,f);links++;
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
  checkStory();
}
const runtime=require('../Kinetics/runtime.cjs');
const {simulation,catalog}=runtime.engine();
const g=simulation.create({catalog,seed:713});
simulation.step(g,{edges:[{slot:1}]});
assert.equal(g.stats.actions,1);
const bundle=runtime.bundle(root);
console.log('Workspace:',profile,'tasks:',tasks,'studio bundle:',bundle.revision,'headless input OK');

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
  function walk(node){
    if(typeof node==='string'&&/^[^\s#]+\.(md|py|png|jpg)(?:#.*)?$/i.test(node))checkFile(scope+node.split('#')[0],'Atlas');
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
