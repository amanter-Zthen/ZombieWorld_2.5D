// A read-only projection for artists, the plan checker and the offline drawer.
// Decisions on the intent board own the order. Neither a citation nor a
// preferred example grants a skill, changes a trial, or enables a paused lane.
(() => {
  'use strict';
  const A=globalThis.Arena;
  function discipline(key) {
    const lower=String(key).toLowerCase();
    const id=A.tierGuide.disciplines.find(d=>[d.id,d.name,d.storyId.toLowerCase()].includes(lower))?.id;
    return id==='body'||lower==='body'?'melee':id||lower;
  }
  function direction(key) {
    const section=discipline(key);
    return A.intent.find(r=>r.id===(section==='melee'?'body':section));
  }
  // Use the projected branch revision (explicit zero is meaningful). Only
  // ownership propagates a family hold. Borrowed inputs remain independent.
  function pending(id){
    const row=A.skillLibrary?.ability(id)||A.skillLibrary?.combo(id);
    if(!row)return;
    if(A.artLibrary.some(m=>m.id===(row.ownerId||id)&&m.pendingRevision))return '整组重制';
    if(A.revisions?.length&&A.revisionPlans?.list().some(g=>g.branches.some(b=>b.targetId===id)))return '单招重制';
  }
  function held(id,revision) {
    const row=A.skillLibrary?.ability(id)||A.skillLibrary?.combo(id);
    const control=A.referenceReview||A.referenceData;
    const hold=control?.holds?.[id];
    if(hold)return hold.reason;
    if(!row)return;
    const expected=revision??control?.versions?.[id]??control?.cards?.find(c=>c.recipe?.id===id)?.recipe.revision;
    return pending(id)||(expected!==undefined&&row.acceptedRevision!==expected?'版本变更，等待重新分析':undefined);
  }
  function picks(key) {
    const board=direction(key);
    return board?.paused?[]:(board?.picks||[]).filter(p=>!held(p.id)&&
      (A.skillLibrary?.ability(p.id)||A.skillLibrary?.combo(p.id)));
  }
  // Historical branches are queryable by exact ID even during a production hold.
  function method(card,move,focus){
    if(!card?.recipe||card.recipe.stale||move?.status!=='approved'||held(card.recipe.id,card.recipe.revision))return null;
    const {id,fit,steps,check}=card.recipe;
    return {id,focus:focus||card.recipe.focus||card.topic,title:move.title||move.name,target:move.source,
      fit,steps,check,sources:card.sources,lesson:card.note,archived:!!direction(card.section)?.paused};
  }
  // The board ranks an example. Its evidence card owns the reusable process.
  // Look up both at read time so a change of direction needs only one edit.
  function candidates(section,cards,moves,methods=[],slot,inputs=[]){
    if(direction(section)?.paused)return [];
    const preferred=picks(section);
    const additional=cards.filter(c=>c.section===section&&c.recipe&&!preferred.some(p=>p.id===c.recipe.id)&&
      moves.some(m=>m.id===c.recipe.id&&m.status==='approved')).map(c=>c.recipe);
    const picked=[...preferred,...additional].flatMap(({id,focus})=>{
      const card=cards.find(c=>c.recipe?.id===id),move=moves.find(m=>m.id===id);
      const entry=method(card,move,focus);
      return entry?[entry]:[];
    });
    // The selected input's own method comes first. Keep the other family
    // references for comparison without changing their relative order.
    const rank=id=>inputs.includes(id)?inputs.indexOf(id):inputs.length;
    picked.sort((a,b)=>rank(a.id)-rank(b.id));
    const other=methods.filter(m=>m.steps&&!m.ids?.some(k=>held(k))).map(m=>({id:m.id,focus:m.topic,target:m.target,at:m.at,
      sources:m.sources,steps:m.steps,check:m.result,lesson:m.note,limits:m.limits,basis:m.basis}));
    if(slot&&!held(slot.id)){
      const {id,name,brief}=slot;
      const card=cards.find(c=>c.section==='motion'&&c.ids.includes(id)&&c.sources.some(s=>s.evidence==='frames'));
      if(card)picked.unshift({id,title:name,target:'Arena/content/references/redraw.json',focus:'原动作与重绘',
        steps:['对照原片 '+brief.clips.map(clip=>clip.join(' ')).join(' / '),brief.principle,brief.adaptation],
        sources:card.sources,lesson:card.note,check:brief.check});
    }
    return [...other.filter(c=>c.basis==='creator'),...picked,...other.filter(c=>c.basis!=='creator')];
  }
  function book(data) {
    const moves=new Map(data.moves.map(m=>[m.id,m]));
    const recipes=new Map(data.cards.filter(c=>c.recipe).map(c=>[c.recipe.id,c]));
    const slots=new Set(Object.keys(data.names));
    const consumers=new Map();
    const dependencies=m=>[...new Set([...m.path,...m.imports].filter(k=>k!==m.id&&moves.has(k)))];
    for(const m of data.moves)for(const key of dependencies(m)){
      if(!consumers.has(key))consumers.set(key,[]);
      consumers.get(key).push(m.id);
    }
    function related(start,upstream) {
      const seen=new Set([start]),result=[];
      for(const id of seen){
        for(const k of (upstream?dependencies(moves.get(id)):consumers.get(id)||[])){
          if(!seen.has(k)){seen.add(k);result.push(k)}
        }
      }
      return result;
    }
    function lookup(id){
      if(slots.has(id)){
        return {id,held:held(id),brief:data.redraw[id],cards:data.cards.filter(c=>c.ids.includes(id)),
          directUsers:data.moves.filter(m=>m.direct.includes(id)).map(m=>m.id),
          comparisons:data.moves.filter(m=>m.compare.includes(id)).map(m=>m.id)};
      }
      const row=moves.get(id);
      if(!row)return null;
      const cards=data.cards.filter(c=>c.ids.includes(id));
      const familyCards=row.parent===id?[]:data.cards.filter(c=>c.ids.includes(row.parent)&&!c.ids.includes(id));
      const own=row.status==='approved'?method(recipes.get(id),row,picks(row.section).find(p=>p.id===id)?.focus):null;
      return {...row,own,held:held(id),cards,familyCards,upstream:related(id,true),downstream:related(id,false),
        siblings:data.moves.filter(m=>m.parent===row.parent&&m.id!==id).map(m=>m.id),
        picks:picks(row.section),blows:id==='vault'?A.vaultMotion.inspect():undefined};
    }
    // A component is part of the input path. A peer is only a comparison.
    // Never route the reviewer through another unapproved study as a baseline.
    function comparison(id){
      const row=moves.get(id);
      if(!row||held(id)||direction(row.section)?.paused)return null;
      const eligible=m=>m&&m.status==='approved'&&m.id!==id&&recipes.has(m.id)&&
        !held(m.id,recipes.get(m.id).recipe.revision)&&!recipes.get(m.id).recipe.stale&&!direction(m.section)?.paused;
      const inputs=[...new Set(row.path)].filter(k=>eligible(moves.get(k)));
      const score=m=>inputs.filter(k=>m.path.includes(k)).length*10+
        (m.kind===row.kind?5:0)-Math.abs(m.tier-row.tier);
      const peers=data.moves.filter(m=>eligible(m)&&m.section===row.section&&!inputs.includes(m.id)&&m.kind===row.kind&&
        (row.kind==='single'||inputs.some(k=>m.path.includes(k))))
        .sort((a,b)=>score(b)-score(a));
      const peer=peers[0];
      return {inputs,peer:peer?.id,shared:inputs.filter(k=>peer?.path.includes(k)),
        intent:row.status==='pending'?A.arts?.[id]?.scale:recipes.get(id)?.recipe.fit};
    }
    function ranked(section){
      const order=picks(section).map(p=>p.id);
      const rank=m=>order.includes(m.id)?order.indexOf(m.id):order.length+(m.status==='approved'?0:1);
      return data.moves.filter(m=>!section||m.section===section).sort((a,b)=>rank(a)-rank(b));
    }
    return {lookup,ranked,comparison};
  }
  A.references=Object.freeze({book,picks,candidates,direction,discipline,held,pending});
})();
