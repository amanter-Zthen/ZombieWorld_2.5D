// Session ownership lives here. Inputs, contacts and rendering have independent clocks.
(() => {
  'use strict';
  const A = globalThis.Arena, C = A.catalog;
  const {motionById:motion, outcomeById:outcome} = A;
  const clone = value => JSON.parse(JSON.stringify(value));
  const finite = Number.isFinite, integer = Number.isSafeInteger;
  const schema = 'arena-tape/1';
  const eventLimit = 128;
  const layoutWarning = '人偶原位与出生点、障碍或其他人偶重叠，已恢复地图初始布置';
  const nested = new Set(['weights','routes','acquired','masteries','learnedRoutes']);
  function emit(state,type,text,extra={}) {
    state.events.push({...extra,clock:state.clock,tick:state.tick,type,text});
    if (state.events.length > eventLimit) state.events.shift();
  }

  // Any game-affecting source revision must also advance this protocol version.
  // Per-file bindings are captured so a changed route cannot silently steal an old input.
  // A successful route load replaces its array. Reuse the exact protocol bytes
  // across resets. New games and imports also check for edits within a source row.
  // Version 3 keeps the exact historical wire format and dispatch. Version 4
  // records both switches, including changes made during a take.
  // Only tapes with an explicit street practice command opt in to v5.
  // Local fire v7/v8 signatures keep private combat changes out of the public replay protocol.
  const practiceRules = rules => typeof rules === 'string' && rules.startsWith('[5,');
  const slotRules = rules => typeof rules === 'string' && (rules.startsWith('[6,') || rules.startsWith('[8,'));
  const customRules = rules => typeof rules==='string' && (rules.startsWith('[7,') || rules.startsWith('[8,'));
  const customFire = c => c.slots.includes('fire') || c.fireChoice!=='auto' || c.weights.blaze>0 || c.weights.wheel>0 || C.routes.some(r=>r.outcome==='blaze'||r.outcome==='wheel');
  const version = (rules,n) => '['+n+rules.slice(2);
  const stripFire = value => { const out={...value}; delete out.fireChoice; if(out.weights){out.weights={...out.weights};delete out.weights.blaze;delete out.weights.wheel;} return out; };
  const modernRules = rules => typeof rules === 'string' && (rules.startsWith('[4,') || practiceRules(rules) || slotRules(rules) || customRules(rules));
  const upgrade = rules => '[4,' + rules.slice(3);
  let revision, signature, guidedSignature, publicSignature, fireSignature;
  function rules(verifySource=false,modern=false,custom=false) {
    const sources = [C.routes,C.abilities,C.outcomes,C.motions,C.tags,C.policy,A.shelf?.items,
      C.routes.length,C.abilities.length,C.outcomes.length,C.motions.length,C.tags.length];
    if (!verifySource && revision?.every((v,i) => v === sources[i]))
      return custom ? fireSignature : modern ? guidedSignature : publicSignature;
    const current = JSON.stringify([3,C.policy,C.abilities.map(a => [a.id,a.kind,a.outcomes]),
      C.routes.map(r => [r.id,r.path,r.outcome,r.trial,r.requirements,!!r.alternative]),
      C.tags.map(t => [t.id,t.default,t.player,t.target]), C.outcomes.map(o => [o.id,o.motionId,o.hit,o.elements]),
      C.motions.map(m => [m.id,m.duration,m.wind,m.active,m.cancel,m.travel,m.distance,m.height])]);
    revision = sources;
    if (signature !== current) {
      signature = current;
      publicSignature = priorRules(current);
      guidedSignature = upgrade(publicSignature);
      fireSignature = version(current,7);
    }
    return custom ? fireSignature : modern ? guidedSignature : publicSignature;
  }

  // Reconstruct trusted records using the live field and configuration validators.
  // Tape data is never used as a method name or as a patch to the game state.
  function verify(test) {
    if (!test) throw Error('回放数据无效，请检查版本、输入记录和动作库');
  }
  function exact(obj, keys) {
    return obj && typeof obj === 'object' && !Array.isArray(obj) &&
      Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj,k));
  }
  // Only replay the pre-blaze format when every earlier motion, recipe,
  // gate, weight and contact still matches. Its fire pool contained spray alone.
  function priorRules(current) {
    const data=JSON.parse(current);
    data[0]=3;
    delete data[1].weights.blaze;
    delete data[1].weights.wheel;
    const fire=data[2].find(row => row[0] === 'fire');
    fire[2]=fire[2].filter(id => id !== 'blaze' && id !== 'wheel');
    data[5]=data[5].filter(row => row[0] !== 'blaze' && row[0] !== 'wheel');
    data[6]=data[6].filter(row => row[0] !== 'motion.blaze' && row[0] !== 'motion.wheel');
    return JSON.stringify(data);
  }
  function matchesRules(candidate,custom) {
    if (typeof candidate !== 'string' || !/^\[[3-8],/.test(candidate)) return false;
    const base = rules(true,modernRules(candidate),custom);
    if (practiceRules(candidate) && !A.practice) return false;
    if (slotRules(candidate) && !(A.skillLibrary && A.practice)) return false;
    if (!custom && C.routes.some(r=>['blaze','wheel'].includes(r.outcome))) return false;
    const current = version(base,Number(candidate[1]));
    if (candidate === current) return true;
    if (candidate.length !== current.length) return false;
    // The desktop ignores key order in extension requirements. Older tapes
    // kept the author's order. Round-trip first to reject duplicate keys and
    // alternate JSON spellings, then require an exact match everywhere else.
    try {
      const data = JSON.parse(candidate), rows = data?.[3];
      if (!Array.isArray(rows) || rows.length !== C.routes.length || JSON.stringify(data) !== candidate)
        return false;
      for (let i=0; i<rows.length; i++) {
        const route = C.routes[i];
        if (!route.extension) continue;
        const keys = Object.keys(route.requirements), gates = rows[i]?.[4];
        if (!Array.isArray(rows[i]) || !exact(gates,keys)) return false;
        rows[i][4] = Object.fromEntries(keys.map(key => [key,gates[key]]));
      }
      return JSON.stringify(data) === current;
    } catch { return false; }
  }
  function readConfig(raw,modern,learned,custom=true) {
    let clean = A.settings(null,raw,!custom);
    if (!custom) clean=stripFire(clean);
    // Old tapes have no learned switches. V6 initial sets are sparse. A
    // later addition to the library defaults on without changing the file.
    if (clean.learnedRoutes) {
      if (!learned) verify(!clean.slots.some(id=>A.skillLibrary.ability(id)));
      delete clean.learnedRoutes;
      if (learned && Object.hasOwn(raw || {},'learnedRoutes'))
        clean.learnedRoutes=readLearned(raw.learnedRoutes);
    }
    if (!modern) {
      verify(clean.guided === false && clean.focus === true);
      if (!Object.hasOwn(raw || {},'guided') && !Object.hasOwn(raw || {},'focus')) {
        delete clean.guided;
        delete clean.focus;
      }
    }
    verify(exact(raw,Object.keys(clean)));
    for (const [key,value] of Object.entries(clean)) {
      if (key === 'slots') verify(Array.isArray(raw.slots) && raw.slots.length === 3 &&
        value.every((v,i) => raw.slots[i] === v));
      else if (nested.has(key)) {
        verify(exact(raw[key],Object.keys(value)) &&
          Object.keys(value).every(k => raw[key][k] === value[k]));
      } else verify(raw[key] === value);
    }
    return clean;
  }
  // One configuration snapshot at spawn, then only changed fields. This
  // includes switches turned off implicitly by exclusive alternative selection.
  function changes(before,after) {
    const patch = {};
    for (const key of Object.keys(after)) {
      if (key === 'routes') {
        const routes = A.routeChanges(before,after);
        if (Object.keys(routes).length) patch.routes = routes;
        continue;
      }
      if (key==='learnedRoutes') {
        const delta=Object.entries(after[key]).filter(([id,v])=>
          v!==(before.mode===after.mode ? before[key]?.[id] ?? true : true));
        if (delta.length) patch[key]=Object.fromEntries(delta);
        continue;
      }
      const value = after[key];
      if (value === before[key]) continue;
      if (nested.has(key)) {
        const delta = Object.entries(value).filter(([k,v]) => v !== before[key][k]);
        if (delta.length) patch[key] = Object.fromEntries(delta);
      } else if (key === 'slots') {
        if (value.some((v,i) => v !== before.slots[i])) patch.slots = value.slice();
      } else patch[key] = value;
    }
    return patch;
  }
  // Check just the supplied keys. Expanding a large catalog for every edit
  // during import would undo the memory savings of sparse recordings.
  function readLearned(raw) {
    verify(raw && typeof raw==='object' && !Array.isArray(raw) && Object.keys(raw).length);
    const clean={};
    for (const [id,value] of Object.entries(raw)) {
      verify(A.skillLibrary.combo(id) && typeof value==='boolean');
      clean[id]=value;
    }
    return clean;
  }
  function readPatch(raw,baseline,learned) {
    const record = v => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length;
    verify(record(raw));
    const patch = {};
    for (const [key,value] of Object.entries(raw)) {
      if (key==='learnedRoutes') {
        verify(learned);
        patch[key]=readLearned(value);
        continue;
      }
      verify(Object.hasOwn(baseline,key));
      if (nested.has(key)) {
        verify(record(value));
        const group = {};
        for (const [id,v] of Object.entries(value)) {
          verify(Object.hasOwn(baseline[key],id));
          if (key === 'routes' || key === 'acquired') verify(typeof v === 'boolean');
          else verify((key === 'weights' ? finite(v) : integer(v)) && v >= 0 && v <= 100);
          group[id] = v;
        }
        patch[key] = group;
      } else if (key === 'slots') {
        verify(Array.isArray(value) && value.length === 3);
        const slots = Array.from(value);
        verify(slots.every(id => id === null || C.abilities.some(a => a.id === id) ||
          learned && A.skillLibrary.ability(id)));
        const used = slots.filter(Boolean);
        verify(new Set(used).size === used.length);
        patch.slots = slots;
      } else {
        if (key === 'mode') verify(value === 'free' || value === 'growth');
        else if (key === 'fireChoice') verify(A.fireChoices.includes(value));
        else if (typeof baseline[key] === 'boolean') verify(typeof value === 'boolean');
        else {
          const max = {tier:5,window:240,cooldown:1200,proficiency:100,mastery:100}[key];
          verify(integer(value) && value >= (key === 'window' ? 1 : 0) && value <= max);
        }
        patch[key] = value;
      }
    }
    return patch;
  }
  const knownTag = id => C.tags.some(t => t.id === id);
  const flag = n => n === 0 || n === 1;
  const targetId = id => typeof id === 'string' && /^target-[1-9][0-9]{0,9}$/.test(id);
  function cleanTags(tags) {
    verify(tags && typeof tags === 'object' && !Array.isArray(tags));
    const result = {};
    for (const [k,v] of Object.entries(tags)) {
      verify(knownTag(k) && flag(v));
      result[k] = v;
    }
    return result;
  }
  function addSkills(signatures,access) {
    const add = id => {
      if (!Object.hasOwn(signatures,id)) signatures[id]=A.practice.skillSignature(id);
    };
    for (const id of access.slots) if (A.skillLibrary.ability(id)) add(id);
    if (access.guided && access.mode==='free')
      for (const row of A.skillLibrary.matches(access.slots,access.tier)) add('skill.'+row.id);
  }
  function validateTape(raw) {
    const custom = customRules(raw?.rules);
    // The standalone v7 trial predates focus and guided slots. Admit only
    // the exact matching fire catalog, then materialize those two defaults.
    const compactFire = custom && !slotRules(raw.rules) &&
      !Object.hasOwn(raw.config || {},'guided') && !Object.hasOwn(raw.config || {},'focus');
    if (typeof raw?.rules==='string' && raw.rules.startsWith('[6,') &&
        !Object.hasOwn(raw,'skills') && Object.hasOwn(raw.config || {},'fireChoice'))
      throw Error('这份记录使用旧版横斩与坠轮规则，请在对应的火系三重试玩中回放。原记录仍可导出。');
    if (typeof raw?.rules === 'string' && raw.rules.startsWith('[4,') && raw.rules.includes('motion.blaze') && !Object.hasOwn(raw.config||{},'fireChoice'))
      throw Error('这份记录使用旧版自动双斩规则，请在原版试玩中回放。原记录仍可导出。');
    if (typeof raw?.rules === 'string' && raw.rules.startsWith('[5,') && raw.rules.includes('motion.blaze') && !Object.hasOwn(raw.config||{},'fireChoice'))
      throw Error('这份记录使用旧版挑斩和齐射灼烧规则，请在二段连携版中回放。原记录仍可导出。');
    const fields = ['schema','rules','seed','duration','map','config','commands'];
    const learned=slotRules(raw?.rules), skills={};
    if (learned) fields.push('skills');
    if (raw && Object.hasOwn(raw,'setup')) fields.push('setup');
    if (raw?.revertedSetup === true) fields.push('revertedSetup');
    verify(exact(raw,fields) &&
      raw.schema === schema && matchesRules(raw.rules,custom) &&
      integer(raw.seed) && raw.seed >= 0 && raw.seed <= 0xffffffff &&
      integer(raw.duration) && raw.duration >= 0 &&
      Array.isArray(raw.commands) && raw.commands.length <= 200000);
    const map = A.validateMap(raw.map);
    const modern = modernRules(raw.rules) && !compactFire, config = readConfig(raw.config,modern,learned,custom);
    const practiceKeys = new Map(), access = {};
    function trackAccess(settings) {
      for (const key of ['mode','tier','guided','slots']) if (Object.hasOwn(settings,key)) access[key]=settings[key];
      if (learned) addSkills(skills,access);
      return settings;
    }
    trackAccess(config);
    let previous = 0;
    const commands = Array.from(raw.commands,row => {
      verify(row && integer(row.at) && row.at >= previous && row.at <= raw.duration);
      previous = row.at;
      const {at,type,x,y,id,tag,value,slot} = row;
      const shape = (...keys) => exact(row,['at','type',...keys]);
      switch (type) {
        case 'practice': {
          verify(practiceRules(raw.rules) || learned);
          if (id === null) { verify(shape('id')); return {at,type,id}; }
          verify(shape('id','signature') && A.practice.canEquip(access,id));
          if (!practiceKeys.has(id)) practiceKeys.set(id,A.practice.signature(A.practice.find(id)));
          verify(row.signature === practiceKeys.get(id));
          return {at,type,id,signature:row.signature};
        }
        case 'move':
          verify(shape('x','y') && finite(x) && finite(y) && Math.hypot(x,y) <= 1.0000001);
          return {at,type,x,y};
        case 'press':
          verify(shape('slot') && integer(slot) && slot >= 0 && slot < 3);
          return {at,type,slot};
        case 'place':
          verify(shape('x','y','tags') && finite(x) && finite(y));
          return {at,type,x,y,tags:cleanTags(row.tags)};
        case 'remove':
          verify(shape('id') && targetId(id));
          return {at,type,id};
        case 'tag':
          verify(shape('id','tag','value') && (targetId(id) || id === 'player') && knownTag(tag) && flag(value));
          return {at,type,id,tag,value};
        case 'resetTargets':
          verify(shape());
          return {at,type};
        case 'configure':
          if (shape('patch')) {
            const patch = readPatch(row.patch,config,learned);
            verify(modern || (!Object.hasOwn(patch,'guided') && !Object.hasOwn(patch,'focus')));
            return {at,type,patch:trackAccess(patch)};
          }
          verify(shape('config'));
          return {at,type,config:trackAccess(readConfig(row.config,modern,learned,custom))};
        default: verify(false);
      }
    });
    const tape = {schema,rules:raw.rules,seed:raw.seed,duration:raw.duration,map,config,commands};
    if (compactFire) {
      const defaults={guided:false,focus:true};
      Object.assign(config,defaults);
      for (const row of commands) if (row.config) Object.assign(row.config,defaults);
    }
    if (learned) {
      verify(exact(raw.skills,Object.keys(skills)) && Object.keys(skills).every(id=>
        typeof skills[id]==='string' && raw.skills[id]===skills[id]));
      tape.skills=skills;
    }
    if (Object.hasOwn(raw,'setup')) tape.setup = A.validateMap({...map,targets:raw.setup}).targets;
    if (raw.revertedSetup) {
      verify(!tape.setup);
      tape.revertedSetup = true;
    }
    return tape;
  }

  // An edited layout belongs to this practice session. Recoil, flash and the
  // player's current position do not change the next attempt's starting marks.
  function retrySetup(map, state) {
    const reserved = new Set([...map.props,...map.targets].map(row => row.id));
    for (const t of state.targets) if (t.placementId) reserved.add(t.placementId);
    let serial = 0;
    const targets = state.targets.map(t => {
      let id = t.placementId;
      if (!id) {
        do { id = 'placed-' + (++serial); } while (reserved.has(id));
        reserved.add(id);
      }
      const {x,y} = t.home || t;
      const name = map.targets.find(row => row.enemyId === t.enemyId)?.name || '训练人偶';
      return {id,name,x,y,r:t.r,enemyId:t.enemyId,visualId:t.visualId,tags:t.tags};
    });
    const setup = A.validateMap({...map,targets}).targets;
    return JSON.stringify(setup) === JSON.stringify(map.targets) ? undefined : setup;
  }
  // This isolated gauge is local to a practice attempt, never part of Field.
  function practiceTarget(t) {
    return {...t,swordHp:outcome('blaze').hit.swords.trainingHp,swordDamage:0,burn:null,wheelExposure:null};
  }
  function initial(map,seed,setup) {
    const {player,targets}=A.spawn(setup ? {...map,targets:setup} : map);
    return {
      player,targets:targets.map(practiceTarget),map,mapId:map.id,seed,rng:seed,
      clock:0,tick:0,paused:false,replaying:false,resetWarning:'',
      move:{x:0,y:0},queue:[],history:[],cooldowns:{},events:[],hits:0,stop:0,action:null,
      swords:null,flights:[],swordDamage:0,wheelFields:[],
      jumpId:null,lastGust:null,castSeq:0,inputSeq:0,hitSeq:0,targetSeq:(setup || map.targets).length,shape:null,fx:[]
    };
  }
  function cast(s,edge) {
    const old = s.action, m = A.actionMotion(edge), o = outcome(edge.outcomeId);
    const transition = old ? {motionId:old.motionId,outcomeId:old.outcomeId,age:old.age,
      duration:old.duration,dx:old.dx,dy:old.dy,blend:C.policy.blend} : null;
    if (transition && s.guided) {
      // Keep one outgoing frame, independent of the new cast's facing, height,
      // contact overlay and clock. Never retain another transition or queue.
      const {x,y,z,vx,vy,vz,walk,fx,fy,recover,turn} = s.player;
      Object.assign(transition,{player:{x,y,z,vx,vy,vz,walk,fx,fy,recover,turn},
        tick:s.tick-1,shape:old.lastShape || null,castId:old.castId,routeId:old.routeId,inputId:old.inputId});
    }
    const castId = 'cast-' + (++s.castSeq);
    if (edge.blazeStage === 1) A.clearSwords(s,'重新凝剑',true);
    // A finishing press can be buffered before the wind reaches a target.
    // Resolve its evidence at the handoff, never from a nearby unrelated cast.
    const link = edge.outcomeId === 'storm' && s.lastGust?.inputId === edge.inputId-1 ?
      {...s.lastGust,targets:s.lastGust.targets.slice()} : null;
    s.action = {...edge,castId,startZ:s.player.z,age:0,duration:m.duration,transition,hitIds:{},confirmedTargets:[],link};
    if (edge.blazeStage===2) Object.assign(s.action,{volleyCount:0,volleyTargetId:null});
    if (edge.outcomeId==='wheel') Object.assign(s.action,{wheelTarget:A.wheelTarget(s,edge),pullTargets:[]});
    if (edge.outcomeId === 'gust') {
      s.lastGust = {castId,inputId:edge.inputId,dx:edge.dx,dy:edge.dy,targets:s.action.confirmedTargets};
    } else s.lastGust = null;
    if (edge.outcomeId === 'jump') s.jumpId = edge.inputId;
    if (edge.routeId) s.jumpId = null;
    emit(s,'attack_start',o.name + (edge.blazeStage === 2 ? ' · 二段' : ''),
      {...edge,cast_id:castId,castId,branchId:o.branchId,air:s.player.z > 0,
      ...(link ? {linked_cast_id:link.castId} : {})});
  }
  function nextAction(s,config) {
    const current = s.action, next = s.queue[0];
    if (!next) return;
    // Guided prefixes and normal follow-ups use exactly the same safe join.
    // Rules v3 recordings require the old shortened and late-dive cancels.
    if (current) {
      const m = A.actionMotion(current);
      let cancel = config.guided && current.outcomeId !== 'blaze' && current.outcomeId !== 'wheel' ? A.handoff(m) : m.cancel;
      if (current.outcomeId !== 'blaze' && current.outcomeId !== 'wheel' && !config.guided && !current.routeId && next.routeId && next.inputId === current.inputId + 1) {
        cancel = current.outcomeId === 'jump' ? m.cancel : Math.min(m.cancel,m.wind + 6);
        if (next.outcomeId === 'slam' && s.player.z > 0 && s.player.z < 11 && s.player.vz < 0)
          cancel = Math.min(cancel,3);
      }
      if (current.age < cancel) return;
    }
    cast(s,A.consume(s,config));
  }
  function advance(s,config) {
    const window = config.guided && config.focus && A.guidedWindow(s,config);
    s.clock++;
    if (s.swords && !s.swords.reserved && s.clock >= s.swords.expires) A.clearSwords(s,'时限已到',true);
    A.tickBurns(s);
    advanceWorld(s,config,window);
    // Fields measure input time and sample the resulting target positions,
    // even on hit stop, a skipped focus step or an authored practice frame.
    if (s.wheelFields.length) A.tickWheelFields(s);
  }
  function advanceWorld(s,config,window) {
    if (s.stop > 0) { s.stop--; return; }
    // Advance by an exact rational number of world ticks. On a press the
    // queue closes this window immediately and the next tick runs at 1x.
    if (window && window.span < window.total) {
      const a = s.practiceCast || s.action;
      a.phase = (a.phase || 0) + window.span;
      if (a.phase < window.total) return;
      a.phase -= window.total;
    }
    s.tick++;
    if (s.practiceCast) {
      A.practice.advance(s,config);
      return;
    }
    nextAction(s,config);
    const previousZ = s.player.z;
    A.advance(s,config);
    if (previousZ > 0 && s.player.z <= 0) s.jumpId = null;
    const a = s.action;
    if (config.guided && a && s.shape) a.lastShape = s.shape;
    if (a?.outcomeId === 'storm' && a.age === motion(a.motionId).wind && !a.confirmedTargets.length)
      emit(s,'link_missed','风雷折击 · 未衔接到回风命中的目标',
        {cast_id:a.castId,linked_cast_id:a.link?.castId ?? null,outcomeId:a.outcomeId,routeId:a.routeId});
    if (a && ++a.age >= a.duration) {
      emit(s,'finish',outcome(a.outcomeId).name + ' · 收招',
        {cast_id:a.castId,outcomeId:a.outcomeId,routeId:a.routeId});
      s.action = null;
    }
  }

  function create(options={}) {
    let config = A.settings(null,options.config), s, recording, defaults, playback, cursor;
    function recordSkills() {
      if (!A.skillLibrary || !A.practice || s.archivedInput) return;
      if (!slotRules(recording.rules) && !config.slots.some(id=>A.skillLibrary.ability(id)) &&
          !A.learnedCombos(config).length &&
          !Object.values(config.learnedRoutes).includes(false) && !recording.commands.at(-1)?.patch?.learnedRoutes) return;
      if (!modernRules(recording.rules)) {
        const legacy={guided:false,focus:true};
        Object.assign(recording.config,legacy);
        for (const row of recording.commands) if (row.config) Object.assign(row.config,legacy);
      }
      recording.rules=version(recording.rules,customRules(recording.rules)?8:6);
      addSkills(recording.skills ??= {},config);
    }
    function start(map,seed,settings,setup,reverted=false,source=null) {
      s = initial(map,seed,setup);
      config = settings;
      s.guided = config.guided;
      // Keep the original read-only baseline even if another game loads a new
      // catalog. Only a standalone tape needs every flag materialized.
      defaults = A.routeDefaults(config.mode);
      let snapshot = {};
      for (const key of Object.keys(config)) {
        if (key==='learnedRoutes') {
          const off=Object.entries(config[key]).filter(([,on])=>!on);
          if (off.length) snapshot[key]=Object.fromEntries(off);
          continue;
        }
        snapshot[key] = key === 'routes' ? A.routeChanges(null,config) : config[key];
      }
      const protocol = source?.rules || rules(!recording,config.guided || !config.focus,customFire(config));
      if (!customRules(protocol)) snapshot=stripFire(snapshot);
      if (!modernRules(protocol) && !Object.hasOwn(source?.config || {},'guided')) {
        delete snapshot.guided;
        delete snapshot.focus;
      }
      recording = {schema,rules:protocol,seed,duration:0,map:clone(map),config:clone(snapshot),commands:[]};
      // Earlier formats predate learned paths. Even an all-body approval
      // must leave historical button edges and focus windows unchanged.
      if (source && !slotRules(protocol)) Object.defineProperty(s,'archivedInput',{value:true,configurable:true});
      recordSkills();
      if (setup) recording.setup = clone(setup);
      if (reverted) { s.resetWarning = layoutWarning; recording.revertedSetup = true; }
      playback = null;
      cursor = 0;
    }
    function reset({mapId = s?.mapId,seed = s?.seed ?? C.policy.seed,keepTargets=false}={}) {
      const preset = s?.practiceId;
      const map = A.maps.find(m => m.id === mapId) || A.maps.find(m => m.id === 'city-07') || A.maps[0];
      let setup, reverted = false;
      if (keepTargets && s?.mapId === map.id) {
        try { setup = retrySetup(map,s); }
        catch { reverted = true; }
      }
      start(A.validateMap(map),integer(seed) ? seed >>> 0 : C.policy.seed,A.settings(null,config),setup,reverted);
      if (preset) practice(preset);
      return s;
    }
    function apply(row,prepared) {
      switch (row.type) {
        case 'move':
          s.move = {x:row.x,y:row.y};
          return true;
        case 'press':
          if (s.practiceId) return A.practice.press(s,config,row.slot);
          return A.input(s,config,row.slot);
        case 'practice':
          return A.practice.equip(s,config,row.id);
        case 'configure': {
          const publicTape=playback && !customRules(playback.rules);
          const next = prepared || (row.patch ? A.settings(config,row.patch,publicTape) :
            A.settings(null,row.config,publicTape));
          // Changing the eligible set cannot revive a partly played prefix.
          // Focus and the cooldown for future commitments leave it intact.
          const toggled=row.patch?.learnedRoutes;
          const revised = config.guided && (!row.patch ||
            Object.keys(row.patch).some(key => !['focus','cooldown','learnedRoutes'].includes(key)));
          if (toggled) for (const a of [s.action,...s.queue]) {
            if (a?.learnedPaths) a.learnedPaths=a.learnedPaths.filter(id=>toggled[id]!==false);
          }
          const emberChanged=A.routeEnabled(config,'ember')!==A.routeEnabled(next,'ember');
          const fireChanged=config.mode!==next.mode || config.fireChoice!==next.fireChoice ||
            ['spray','blaze','wheel'].some(id=>config.weights[id]!==next.weights[id]) ||
            (config.slots.includes('fire') && !next.slots.includes('fire')) ||
            (A.blazeReady(config) && !A.blazeReady(next));
          if (fireChanged) {
            A.clearSwords(s,'试炼条件改变');
            A.clearWheelFields(s,'试炼条件改变');
            for (const t of s.targets) A.clearBurn(s,t,'试炼条件改变');
            // A live swing keeps its physical recovery, so changing the fire
            // selection never grants a free cancel or a new formation.
            if (s.action?.outcomeId==='blaze') s.action.skipGuard=true;
            if (s.action?.outcomeId==='wheel') {
              s.action.skipField=true;
              s.action.pullTargets.length=0;
            }
          }
          // The spray and arc trials share identical single-move weights.
          // Switching their recipe alone also retires unstarted fire cues.
          const resetFire=!publicTape && (fireChanged || emberChanged);
          if (resetFire) s.queue=s.queue.filter(edge=>!outcome(edge.outcomeId).fire);
          if (resetFire || config.mode !== next.mode || config.slots.some((v,i) => next.slots[i] !== v) ||
              config.guided !== next.guided || revised)
            s.history.length = 0;
          config = next;
          s.guided = config.guided;
          if (s.practiceId && revised) A.practice.equip(s,config,null);
          if ((s.practiceCast?.learned || s.vines) && (revised || toggled)) A.practice.revise(s,config);
          recordSkills();
          return config;
        }
        case 'place': {
          if (!A.canPlace(s,row.x,row.y)) {
            emit(s,'rejected',s.targets.length >= 64 ? '人偶已达 64 个' : '请选择街区内无障碍、离其他人偶至少 20 像素的空地');
            return null;
          }
          const id = 'target-' + (++s.targetSeq);
          const target = A.entity(id,row.x,row.y,10,'target',row.tags);
          s.targets.push(practiceTarget({...target,enemyId:'training-dummy',placementId:null}));
          emit(s,'place','已放置人偶',{targetId:id});
          return id;
        }
        case 'remove': {
          const index = s.targets.findIndex(t => t.id === row.id);
          if (index < 0) return false;
          s.targets.splice(index,1);
          A.dropFlights(s,row.id,'目标移除');
          if (s.action?.pullTargets) s.action.pullTargets=s.action.pullTargets.filter(id=>id!==row.id);
          if (s.shape?.targetId === row.id) s.shape = null;
          emit(s,'remove','已移除人偶',{targetId:row.id});
          return true;
        }
        case 'tag': {
          const entity = row.id === s.player.id ? s.player : s.targets.find(t => t.id === row.id);
          if (!entity) return false;
          entity.tags[row.tag] = row.value;
          if (row.tag === 'tag:invulnerable' && row.value) A.dropFlights(s,row.id,'目标免疫');
          if (row.tag === 'tag:invulnerable' && row.value) A.clearBurn(s,entity,'目标免疫');
          if (row.tag === 'tag:invulnerable' && row.value && entity!==s.player) {
            entity.wheelExposure=null;
            if (s.action?.pullTargets) s.action.pullTargets=s.action.pullTargets.filter(id=>id!==row.id);
          }
          if (row.tag === 'tag:invulnerable' && row.value && s.shape?.targetId === row.id) s.shape = null;
          return true;
        }
        case 'resetTargets':
          A.dropFlights(s,null,'人偶复位');
          A.clearWheelFields(s,'人偶复位');
          if (s.action?.pullTargets) s.action.pullTargets.length=0;
          if (s.shape?.targetId) s.shape = null;
          s.targets = A.spawn(s.map).targets.map(t => practiceTarget({...t,id:'target-' + (++s.targetSeq)}));
          emit(s,'resetTargets','已恢复场地的初始人偶');
          return true;
      }
    }
    function command(type,fields={},prepared) {
      const row = {at:s.clock,type,...fields};
      recording.commands.push(row);
      return apply(row,prepared);
    }
    function playDue() {
      while (cursor < playback.commands.length && playback.commands[cursor].at === s.clock) {
        const row = playback.commands[cursor++];
        recording.commands.push(row);
        apply(row);
      }
      if (s.clock === playback.duration) stopReplay();
    }
    function stopReplay() {
      playback = null;
      s.replaying = false;
      delete s.archivedInput;
    }
    function activeOutcomes() {
      const live = new Set();
      for (const a of C.abilities) {
        if (!config.slots.includes(a.id) || (a.kind === 'element' && !A.gate(config,a.id).ok)) continue;
        for (const id of a.outcomes) if (config.weights[id] > 0) live.add(id);
      }
      for (const route of A.activeRoutes(config)) live.add(route.outcome);
      for (const id of config.slots)
        if (A.skillLibrary?.ability(id) && A.gate(config,id).ok) live.add(id);
      for (const route of A.learnedCombos(config)) live.add('skill.'+route.id);
      return [...live];
    }
    // The immutable rules string and switch baseline are shared by local takes.
    // Each caller still owns its commands, map, configuration and setup.
    function localTake() {
      const {schema,rules,...data} = recording;
      return {defaults,tape:{schema,rules,...clone({...data,duration:s.clock})}};
    }
    function configure(patch) {
      if (playback) return config;
      const next = A.settings(config,patch); let delta=changes(config,next);
      if (!customRules(recording.rules) && customFire(next)) {
        const hasPractice=practiceRules(recording.rules) || slotRules(recording.rules);
        recording.rules=rules(true,true,true);
        const extend=value=>{value.weights={...value.weights,blaze:0,wheel:0};value.fireChoice='auto'; if (!Object.hasOwn(value,'guided')) Object.assign(value,{guided:false,focus:true});};
        extend(recording.config);
        for(const row of recording.commands) if(row.config) extend(row.config);
        if (hasPractice) {
          recording.rules=version(recording.rules,8);
          recording.skills ??= {};
        }
      }
      if(!customRules(recording.rules)) delta=stripFire(delta);
      if (!modernRules(recording.rules) && (next.guided || !next.focus)) {
        // A UI can opt in after spawn, even after resuming an old recording.
        // Mark its earlier inputs explicitly as legacy before appending edits.
        recording.rules = upgrade(recording.rules);
        const legacy = {guided:false,focus:true};
        Object.assign(recording.config,legacy);
        for (const row of recording.commands) if (row.config) Object.assign(row.config,legacy);
      }
      return Object.keys(delta).length ? command('configure',{patch:delta},next) : config;
    }
    function practice(id) {
      if (playback || !A.practice || (id !== null && !A.practice.canEquip(config,id))) return false;
      if ((s.practiceId ?? null) === id) return true;
      if (!slotRules(recording.rules) && !customRules(recording.rules)) recording.rules = '[5,' + recording.rules.slice(3);
        // Custom fire and learned rehearsal retain their own signature.
        else if (customRules(recording.rules) && !slotRules(recording.rules)) { recording.rules=version(recording.rules,8); recording.skills={}; }
      return command('practice',id===null ? {id} : {id,signature:A.practice.signature(A.practice.find(id))});
    }
    reset(options);
    return {
      get state() { return s; },
      get config() { return config; },
      reset,stopReplay,activeOutcomes,configure,practice,
      offer() {
        const window = A.guidedWindow(s,config);
        if (!window) return null;
        const {keys,left,total,rate} = window;
        return {keys,left,total,rate};
      },
      gate(id) { return A.gate(config,id); },
      pause(on = !s.paused) { return (s.paused = !!on); },
      step(ticks=1) {
        if (!integer(ticks) || ticks < 0) throw new RangeError('步数须为非负整数');
        for (let n = 0; n < ticks && !s.paused; n++) {
          advance(s,config);
          if (playback) {
            playDue();
            if (!playback) break;
          }
        }
        return s;
      },
      move(x,y) {
        if (playback || !finite(x) || !finite(y)) return false;
        const length = Math.hypot(x,y);
        if (length) { x /= length; y /= length; }
        // JSON drops signed zero. Canonicalize before atan2 can choose a turn direction.
        x = x || 0;
        y = y || 0;
        if (s.move.x === x && s.move.y === y) return true;
        return command('move',{x,y});
      },
      press(slot) {
        return !playback && !s.paused && integer(slot) && slot >= 0 && slot < 3 && command('press',{slot});
      },
      applyRules(preferences={}) {
        if (playback) return {config,slots:config.slots.slice(),patch:{},changed:false,reasons:['回放中']};
        const result = A.ruleLoadout(config,preferences);
        if (result.changed) result.config = configure(result.patch);
        return result;
      },
      place(x,y,tags={}) {
        if (playback || !finite(x) || !finite(y)) return null;
        try { tags = cleanTags(tags); } catch { return null; }
        return command('place',{x,y,tags});
      },
      remove(id) { return !playback && targetId(id) && command('remove',{id}); },
      tag(id,tag,value) {
        return !playback && (id === 'player' || targetId(id)) && knownTag(tag) && flag(value) &&
          command('tag',{id,tag,value});
      },
      resetTargets() { return !playback && command('resetTargets'); },
      localTake,
      tape() {
        const {tape} = localTake();
        tape.config.routes = {...defaults,...tape.config.routes};
        return tape;
      },
      replay(raw) {
        const tape = validateTape(raw);
        start(tape.map,tape.seed,A.settings(null,tape.config,!customRules(tape.rules)),
          tape.setup,tape.revertedSetup,tape);
        playback = tape;
        s.replaying = true;
        playDue();
        return s;
      }
    };
  }
  Object.assign(A,{create,validateTape,emit,Hz:C.policy.Hz});
})();
