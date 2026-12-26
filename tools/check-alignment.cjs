// Cross-file checks on the authored layer skeleton and the live Arena catalog.
// This never expands episodes or promotes a preview to a campaign unlock.
'use strict';
const assert=require('node:assert/strict');

function checkCampaign(registry,defs,atlas){
  const schema=defs.layer_registry_v1.properties;
  assert.equal(registry.schema,schema.schema.const);
  assert.equal(registry.compatible_atlas_schema,schema.compatible_atlas_schema.const);
  if(atlas)assert.equal(registry.compatible_atlas_schema,atlas.schema_version);
  const maps=new Map(atlas?.mid_level_maps.map(m=>[m.id,m]));
  const slots=new Map(atlas?.reserved_world_slots.map(s=>[s.id,s]));
  const layers=new Set(),instances=new Set();
  const shape=schema.layers.items,validInstance=new RegExp(defs.instance_id.pattern);
  const validLayer=new RegExp(shape.properties.layer_id.pattern),validMap=new RegExp(shape.properties.mid_id.pattern);
  const costs=defs.return_cost_class.enum;
  assert(registry.layers.length,'Empty campaign');
  for(const layer of registry.layers){
    const {layer_id:key,mid_id,instances:rows,climax_instance_id:climax,prerequisites:edges={}}=layer;
    for(const field of shape.required)assert(Object.hasOwn(layer,field),key+' missing '+field);
    assert(validLayer.test(key) && validMap.test(mid_id),key+' invalid layer or map ID '+mid_id);
    assert(!layers.has(key),'Duplicate layer '+key);
    layers.add(key);
    const map=maps.get(mid_id);
    if(atlas)assert(map,key+' unknown map '+mid_id);
    assert(shape.properties.topology.enum.includes(layer.topology),key+' invalid topology');
    assert(costs.includes(layer.return_cost_class),key+' invalid return cost');
    const mounts=layer.allowed_episode_mounts;
    assert(Array.isArray(mounts) && new Set(mounts).size===mounts.length,key+' invalid mounts');
    for(const kind of mounts)assert(defs.mount_kind.enum.includes(kind),key+' invalid mount '+kind);

    const required=layer.required_instance_ids,optional=layer.optional_instance_ids;
    assert(Array.isArray(required) && Array.isArray(optional),key+' invalid instance lists');
    const classified=[...required,...optional,climax];
    assert.deepEqual(classified.sort(),Object.keys(rows).sort(),key+' classify each instance exactly once');
    const side=new Set(optional);
    for(const [id,row] of Object.entries(rows)){
      assert(validInstance.test(id) && !instances.has(id),key+' invalid or duplicate instance '+id);
      instances.add(id);
      assert.equal(row.required,!side.has(id),id+' required flag disagrees with its group');
      assert(costs.includes(row.return_cost_class),id+' invalid return cost');
      assert(row.beat_id || row.slot_id,id+' missing story anchor');
      if(!map)continue; // Sparse profiles include layers and contracts, without Atlas.
      if(row.beat_id)assert(map.story_beat_refs.includes(row.beat_id),id+' wrong map for '+row.beat_id);
      if(row.slot_id)assert(map.free_slot_ids.includes(row.slot_id),id+' wrong map for '+row.slot_id);
      if(row.world_slot_id){
        const world=slots.get(row.world_slot_id);
        assert(world,id+' unknown world slot '+row.world_slot_id);
        if(world.story_beat_refs?.length)assert(world.story_beat_refs.includes(row.beat_id),id+' mismatched world beat');
        if(world.free_slot_ids?.length)assert(world.free_slot_ids.includes(row.slot_id),id+' mismatched world slot');
      }
    }
    if(map)for(const beat of layer.post_clear_beat_ids||[])assert(map.story_beat_refs.includes(beat),key+' invalid post-clear beat '+beat);
    for(const window of [layer.transit_beat,layer.hub_window]){
      if(!window)continue;
      for(const field of ['slot_id','beat_id']){
        if(window[field])assert(Object.values(rows).some(row=>row[field]===window[field]),
          key+' unknown episode anchor '+window[field]);
      }
    }

    // The climax also depends implicitly on every required instance.
    for(const id of Object.keys(edges))assert(Object.hasOwn(rows,id),key+' unknown gate '+id);
    const active=new Set(),done=new Set();
    function visit(id){
      if(done.has(id))return;
      assert(!active.has(id),key+' prerequisite cycle at '+id);
      active.add(id);
      const deps=edges[id]||[];
      assert(Array.isArray(deps) && new Set(deps).size===deps.length,id+' invalid prerequisites');
      for(const dep of id===climax?[...deps,...required]:deps){
        assert(Object.hasOwn(rows,dep),id+' missing prerequisite '+dep);
        assert(side.has(id)||!side.has(dep),id+' blocked by optional '+dep);
        visit(dep);
      }
      active.delete(id);
      done.add(id);
    }
    for(const id of classified)visit(id);
  }
  console.log('Campaign:',layers.size,'layers,',instances.size,'instances, gates OK'+(atlas?', Atlas anchors OK':''));
}

function checkArenaStory(api,combat,balance){
  // Compare stable identifiers in the story tables. Names, experimental
  // choreography and balance coefficients may change independently.
  const pillars=new Map(Array.from(combat.matchAll(/^\|[^|]*`(BP-[A-Z]+)`[^|]*\|\s*`([a-z]+)`/gm),m=>[m[1],m[2]]));
  const physical=api.catalog.abilities.filter(a=>a.kind==='body');
  assert.equal(pillars.size,3,'Review the three physical bindings in the combat table');
  assert.deepEqual(Array.from(physical,a=>a.storyId).sort(),[...pillars.keys()].sort(),'Physical pillars differ');
  for(const a of physical)assert.equal(pillars.get(a.storyId),a.id,a.storyId+' ability mismatch');
  const disciplines=api.tierGuide.disciplines;
  const tracks=new Map(disciplines.map(d=>[d.storyId,d]));
  const ids=new Set(Array.from(combat.matchAll(/`(E-\d{2})[ \t]+[^`\n]+`/g),m=>m[1]));
  assert.equal(ids.size,10,'Review the 7+1+2 story tracks');
  assert.deepEqual(Array.from(disciplines,d=>d.storyId).sort(),[...ids].sort(),'Tier drawer tracks differ');
  assert.equal(tracks.get('E-03')?.ice?.storyId,'E-03b','Ice shares the water slot');
  assert.deepEqual([...tracks.get('E-08').bindings].sort(),[...pillars.keys()].sort(),'Body track bindings differ');
  for(const a of api.catalog.abilities.filter(a=>a.kind==='element')){
    assert(tracks.has(a.storyId) && a.storyId!=='E-08',a.id+' unknown element '+a.storyId);
    // Additional skills can share a track without taking its name.
    const family=disciplines.find(d=>d.id===a.id);
    if(family)assert.equal(a.storyId,family.storyId,a.id+' element mismatch');
  }
  for(const row of [...api.artLibrary,...Object.values(api.arts)]){
    assert(tracks.has(row.element),row.id+' unknown visual element '+row.element);
  }
  const profile=api.builds.profile;
  assert(balance.includes('profile_id: '+profile.id+'`') && balance.includes('approval: '+profile.status+'`'),
    'Allocation profile differs from the story reference');
  console.log('Story bindings:',pillars.size,'physical pillars,',tracks.size,'tracks,',profile.id,profile.status);
}

module.exports={checkCampaign,checkArenaStory};
