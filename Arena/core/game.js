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
  // v3 is unguided. v4/5/6 preserve the historical slowdown on every cue.
  // v7/8/9 keep their respective guided, preset and learned wire formats
  // with the third-press-only clock. Replaying a take keeps its own policy.
  // v10/11/12 use steering, native transfers and independent delivery clocks.
  // v13 learned slots use the admitted wind, wood and lightning revisions
  // and share the live equipment and world-effect handler with street trials.
  // v14 keeps in-progress actions on rebind, preserves a pending kick
  // on a rejected second step, and lands interrupted casts from live z.
  // v15/16/17 retain the native/preset/learned wire formats and add
  // ground melee assistance. Promote on the first step or hit-stop buffer.
  // v18/19/20 share the first-press reach and predict outgoing recoil.
  const version = rules => typeof rules==='string' ? Number(/^\[([3-9]|1[0-9]|20),/.exec(rules)?.[1] || 0) : 0;
  const practiceRules = rules => [5,8,11,16,19].includes(version(rules));
  const slotRules = rules => [6,9,12,13,14,17,20].includes(version(rules));
  const modernRules = rules => version(rules)>=4;
  const withVersion = (rules,v) => version(rules)===v ? rules : '['+v+rules.slice(rules.indexOf(','));
  const upgrade = rules => withVersion(rules,10);
  // Bind the policy to the attempt, outside its public state. Only a
  // transition that needs it upgrades a new recording. An archived take
  // keeps its original policy through playback and appended commands.
  const controlPolicy=new WeakMap();
  function recordApproach(state) {
    const tape=controlPolicy.get(state);
    if (!tape || version(tape.rules)>=15) return;
    tape.rules=withVersion(tape.rules,slotRules(tape.rules) ? 20 : practiceRules(tape.rules) ? 19 : 18);
  }
  function preserveMotion(state) {
    const tape=controlPolicy.get(state);
    if (tape===false) return false;
    if (tape && version(tape.rules)===13) tape.rules=withVersion(tape.rules,14);
    return true;
  }
  let revision, signature, guidedSignature;
  function rules(verifySource=false,modern=false) {
    const sources = [C.routes,C.abilities,C.outcomes,C.motions,C.tags,C.policy,A.shelf?.items,
      C.routes.length,C.abilities.length,C.outcomes.length,C.motions.length,C.tags.length];
    if (!verifySource && revision?.every((v,i) => v === sources[i])) return modern ? guidedSignature : signature;
    const current = JSON.stringify([3,C.policy,C.abilities.map(a => [a.id,a.kind,a.outcomes]),
      C.routes.map(r => [r.id,r.path,r.outcome,r.trial,r.requirements,!!r.alternative]),
      C.tags.map(t => [t.id,t.default,t.player,t.target]), C.outcomes.map(o => [o.id,o.motionId,o.hit,o.elements]),
      C.motions.map(m => [m.id,m.duration,m.wind,m.active,m.cancel,m.travel,m.distance,m.height])]);
    revision = sources;
    if (signature !== current) {
      signature = current;
      guidedSignature = upgrade(current);
    }
    return modern ? guidedSignature : signature;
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
  function matchesRules(candidate) {
    if (!version(candidate)) return false;
    const base = rules(true,modernRules(candidate));
    if (practiceRules(candidate) && !A.practice) return false;
    if (slotRules(candidate) && !(A.skillLibrary && A.practice)) return false;
    const current = withVersion(base,version(candidate));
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
  // Several Linjiang handouts recorded v13/v14. A missing new combo is
  // indistinguishable from data loss. Require an explicit catalog choice.
  const priorCatalogs=new Map();
  let released = {
    quake:'286-be03c046', windpunch:'297-8b135d80', orb:'270-a733dbb5', briarbind:'5022-b923bc56',
    thunderseed:'4492-172834f7', thunderfall:'3962-eab27281', tidecall:'13295-72e4717d',
    stratalift:'6930-4a40203f', stratabreak:'200-54650783', metalform:'183-107bc77e',
    cindercoat:'179-f0fe4ea3', windstepbase:'7947-d158f741',
    'skill.rising':'396-dfe1e948', 'skill.falling':'313-cfbd18ac', 'skill.drive':'315-24ee3da5',
    'skill.briar':'6770-60403fa9', 'skill.thunder':'23957-a142546d', 'skill.tide':'30337-7d513206',
    'skill.strata':'428-c233ede2', 'skill.metal':'9685-a01a9063', 'skill.metalstrike':'339-46c21456',
    'skill.metalcut':'450-d918327', 'skill.cinder':'10046-6bd1320f', 'skill.cinderjump':'4171-428aaece',
    'skill.cinderstrike':'753-72d3d4aa', 'skill.cinderdash':'611-4534bdde', 'skill.windstep':'13162-b0c36075'
  };
  // Each step freezes the preceding handout and lists only the additions
  // that followed it. Their order also selects the earliest affected catalog.
  function snapshotBefore(count,label,additions) {
    priorCatalogs.set('linjiang-'+count+'/1',{label,skills:released,added:Object.keys(additions)});
    released={...released,...additions};
  }
  snapshotBefore(11,'「沉拳掀潮」等 8 招',{
    reed:'8998-8e6bbf88', kiln:'275-d3ee29', fault:'5193-3c800854', stormorb:'403-1ad73890',
    'skill.wake':'7766-c7056edf', 'skill.thorn':'17252-cdffaaae',
    'skill.pulse':'476-6515550b', 'skill.crag':'10914-e859bcca'
  });
  snapshotBefore(19,'「掠地棘篱」',{'skill.rootrun':'3821-fa9a568a'});
  snapshotBefore(20,'「错步连环击」「掠水卷潮」等 5 招',{
    lance:'222-e655a544', 'skill.vault':'13469-1a379026', edgecall:'16108-41674ef2',
    geyser:'10330-367bece9', 'skill.breaker':'20185-1a2d5a15'
  });
  snapshotBefore(25,'「双焰凌空」',{'skill.updraft':'29287-65a2124e'});
  // The standalone grant introduces no ambiguous input path. Exclude it
  // from pre-library takes without requesting a migration for existing kits.
  released.emberstock='401-1a17c33c';
  const admissionLabel=marker=>priorCatalogs.get(marker)?.label;
  // V6, v9 and v12 shipped the seven families in the fixed practice
  // catalog. Keep separately registered studies subject to their own
  // exact signatures, including independent physical-only recipes.
  function legacyLibrary() {
    const select=(rows,prefix)=>rows.filter(row=>A.practice.find(row.ownerId) || !Object.hasOwn(released,prefix+row.id))
      .map(row=>[row.id,row]);
    return A.skillProjection.project(select(A.skillLibrary.abilities,''),select(A.skillLibrary.combos,'skill.'),[]);
  }
  function verifyCatalog(admission) {
    for (const [key,expected] of Object.entries(priorCatalogs.get(admission).skills))
      verify(A.practice.skillSignature(key)===expected);
  }
  function priorLibrary(admission) {
    const singles=new Map(), combos=new Map();
    for (const key of Object.keys(priorCatalogs.get(admission).skills)) {
      const combo=key.startsWith('skill.'), id=combo ? key.slice(6) : key;
      const row=combo ? A.skillLibrary.combo(id) : A.skillLibrary.ability(id);
      if (row) (combo ? combos : singles).set(id,row);
    }
    return A.skillProjection.project(singles,combos,[]);
  }
  // Reuse the private library binding on normalized settings. A historical
  // take has ordinary street controls and never acquires a trial identity.
  function settings(current,edit,projection) {
    const next=A.settings(current,edit,projection);
    if (projection && !projection.id) delete next.trialId;
    return next;
  }
  function readConfig(raw,modern,learned,projection) {
    const clean = settings(null,raw,projection);
    // Old tapes have no learned switches. Sparse learned switches default
    // on only for members of this recording's catalog.
    if (clean.learnedRoutes) {
      if (!learned) verify(!clean.slots.some(id=>A.skillLibrary.ability(id)));
      delete clean.learnedRoutes;
      if (learned && Object.hasOwn(raw || {},'learnedRoutes'))
        clean.learnedRoutes=readLearned(raw.learnedRoutes,A.libraryFor(clean));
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
  function readLearned(raw,library) {
    verify(raw && typeof raw==='object' && !Array.isArray(raw) && Object.keys(raw).length);
    const clean={};
    for (const [id,value] of Object.entries(raw)) {
      verify(library.combo(id) && typeof value==='boolean');
      clean[id]=value;
    }
    return clean;
  }
  function readPatch(raw,baseline,library) {
    const record = v => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length;
    verify(record(raw));
    const patch = {};
    for (const [key,value] of Object.entries(raw)) {
      if (key==='learnedRoutes') {
        verify(library);
        patch[key]=readLearned(value,library);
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
          library?.ability(id)));
        const used = slots.filter(Boolean);
        verify(new Set(used).size === used.length);
        patch.slots = slots;
      } else {
        if (key === 'mode') verify(value === 'free' || value === 'growth');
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
  function updateAccess(access,settings) {
    for (const key of ['mode','tier','guided','slots']) if (Object.hasOwn(settings,key)) access[key]=settings[key];
  }
  // Match the recorded slot set even if weights temporarily prevent a cast.
  const matches = (access,library) => access.guided && access.mode==='free' ?
    library.matches(access.slots,access.tier) : [];
  function noteMissing(missing,access,skills) {
    for (const row of matches(access,A.skillLibrary)) {
      const key='skill.'+row.id;
      if (!skills || !Object.hasOwn(skills,key)) missing.add(key);
    }
  }
  function admissionFor(missing) {
    for (const [marker,{added}] of priorCatalogs)
      if (added.some(key=>missing.has(key))) return marker;
  }
  function addSkills(signatures,access,protocol,library) {
    const add = id => {
      if (!Object.hasOwn(signatures,id)) signatures[id]=A.practice.skillSignature(id,protocol<10,protocol<13);
    };
    for (const id of access.slots) if (library.ability(id)) add(id);
    for (const row of matches(access,library)) add('skill.'+row.id);
  }
  function readTape(raw) {
    const fields = ['schema','rules','seed','duration','map','config','commands'];
    const learned=slotRules(raw?.rules), skills={};
    const historical=raw && Object.hasOwn(raw,'admission');
    if (historical) {
      verify(priorCatalogs.has(raw.admission) && [13,14].includes(version(raw.rules)));
      fields.push('admission');
    }
    if (learned) fields.push('skills');
    if (raw && Object.hasOwn(raw,'setup')) fields.push('setup');
    if (raw?.revertedSetup === true) fields.push('revertedSetup');
    verify(exact(raw,fields) &&
      raw.schema === schema && matchesRules(raw.rules) &&
      integer(raw.seed) && raw.seed >= 0 && raw.seed <= 0xffffffff &&
      integer(raw.duration) && raw.duration >= 0 &&
      Array.isArray(raw.commands) && raw.commands.length <= 200000);
    const map = A.validateMap(raw.map);
    if (historical) verifyCatalog(raw.admission);
    // V4/v5 and v7/v8 can promote to v6 and v9 on continuation.
    const protocol=version(raw.rules), legacy=protocol>=4 && protocol<=9 || protocol===12;
    let projection=historical ? {admission:raw.admission,library:priorLibrary(raw.admission)} :
      legacy && A.skillLibrary && A.practice ? {library:legacyLibrary()} : null;
    const native=[10,11].includes(protocol) && A.skillLibrary ? new Set() : null;
    const modern = modernRules(raw.rules), config = readConfig(raw.config,modern,learned,projection);
    const library=learned ? A.libraryFor(config) : null;
    const practiceKeys = new Map(), access = {};
    function trackAccess(settings) {
      updateAccess(access,settings);
      if (learned) addSkills(skills,access,protocol,library);
      else if (native) noteMissing(native,access);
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
            const patch = readPatch(row.patch,config,library);
            verify(modern || (!Object.hasOwn(patch,'guided') && !Object.hasOwn(patch,'focus')));
            return {at,type,patch:trackAccess(patch)};
          }
          verify(shape('config'));
          return {at,type,config:trackAccess(readConfig(row.config,modern,learned,projection))};
        default: verify(false);
      }
    });
    const tape = {schema,rules:raw.rules,seed:raw.seed,duration:raw.duration,map,config,commands};
    // V10/v11 have no learned inputs. Keep physical openings physical
    // after stopReplay(). Verify the catalog only on learned enrollment.
    if (native?.size) {
      const admission=admissionFor(native);
      if (admission) projection={admission,library:priorLibrary(admission)};
    }
    if (historical) tape.admission=projection.admission;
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
    return {tape,projection};
  }
  const validateTape = raw => readTape(raw).tape;
  function migratePreAdmissionTape(raw) {
    verify(raw && typeof raw==='object' && !Array.isArray(raw) && !Object.hasOwn(raw,'admission') &&
      [13,14].includes(version(raw.rules)) && A.skillLibrary && raw.skills &&
      Array.isArray(raw.commands) && raw.commands.length<=200000);
    // Find the earliest admission that added a missing eligible route,
    // across all loadouts. This selects exactly one catalog for full
    // validation. Never retry failed validation with a smaller catalog.
    const missing=new Set(), access={};
    function inspect(edit) {
      verify(edit && typeof edit==='object');
      updateAccess(access,edit);
      noteMissing(missing,access,raw.skills);
    }
    inspect(raw.config);
    for (const row of raw.commands) if (row?.type==='configure') inspect(row.patch || row.config);
    const admission=admissionFor(missing);
    verify(admission);
    return validateTape({...raw,admission});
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
  function initial(map,seed,setup) {
    return {
      ...A.spawn(setup ? {...map,targets:setup} : map),map,mapId:map.id,seed,rng:seed,
      clock:0,tick:0,paused:false,replaying:false,resetWarning:'',
      move:{x:0,y:0},queue:[],history:[],cooldowns:{},events:[],hits:0,stop:0,action:null,
      jumpId:null,lastGust:null,castSeq:0,inputSeq:0,hitSeq:0,targetSeq:(setup || map.targets).length,shape:null,fx:[]
    };
  }
  function cast(s,edge) {
    const old = s.action, m = motion(edge.motionId), o = outcome(edge.outcomeId);
    const transition = old ? {motionId:old.motionId,outcomeId:old.outcomeId,age:old.age,
      duration:old.duration,dx:old.dx,dy:old.dy,blend:C.policy.blend} : null;
    if (transition && s.guided) {
      // Keep one outgoing frame, independent of the new cast's facing, height,
      // contact overlay and clock. Never retain another transition or queue.
      const {x,y,z,vx,vy,vz,walk,fx,fy,recover,turn} = s.player;
      Object.assign(transition,{player:{x,y,z,vx,vy,vz,walk,fx,fy,recover,turn},
        tick:s.tick-1,shape:old.lastShape || null,castId:old.castId,routeId:old.routeId,inputId:old.inputId});
      // An airborne follow-up can start before the eight-tick return ends.
      // Carry its original clock so changing actions never restarts the blend.
      if (old.returnFrom && s.tick-old.returnFrom.tick<8)
        transition.returnFrom={...old.returnFrom};
    }
    const castId = 'cast-' + (++s.castSeq);
    // A finishing press can be buffered before the wind reaches a target.
    // Resolve its evidence at the handoff, never from a nearby unrelated cast.
    const link = edge.outcomeId === 'storm' && s.lastGust?.inputId === edge.inputId-1 ?
      {...s.lastGust,targets:s.lastGust.targets.slice()} : null;
    s.action = {...edge,castId,startZ:s.player.z,age:0,duration:m.duration,transition,hitIds:{},confirmedTargets:[],link};
    if (edge.outcomeId === 'gust') {
      s.lastGust = {castId,inputId:edge.inputId,dx:edge.dx,dy:edge.dy,targets:s.action.confirmedTargets};
    } else s.lastGust = null;
    if (edge.outcomeId === 'jump') s.jumpId = edge.inputId;
    if (edge.routeId) s.jumpId = null;
    emit(s,'attack_start',o.name,{...edge,cast_id:castId,castId,branchId:o.branchId,air:s.player.z > 0,
      ...(link ? {linked_cast_id:link.castId} : {})});
  }
  function nextAction(s,config) {
    const current = s.action, next = s.queue[0];
    if (!next) return;
    // Guided prefixes and normal follow-ups use exactly the same safe join.
    // Rules v3 recordings require the old shortened and late-dive cancels.
    if (current) {
      const m = motion(current.motionId);
      let cancel = config.guided ? A.handoff(m) : m.cancel;
      if (!config.guided && !current.routeId && next.routeId && next.inputId === current.inputId + 1) {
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
    if (s.practiceCast?.transfer) A.practice.transfer(s,cast);
    if (s.practiceCast && !s.practiceCast.transfer) {
      if (s.practiceCast.delivery==='trial') {
        A.street.stepScene(s);
        A.trialDelivery.advance(s,config);
      } else A.practice.advance(s,config,advanceBody);
      return;
    }
    advanceBody(s,config);
  }
  function advanceBody(s,config) {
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
      // A physical attack can finish while the original jump still carries it.
      s.action = a.carry && s.player.flight ? {...a.carry,age:s.player.flight.age} : null;
    }
  }

  function create(options={},trial=null) {
    let config = A.settings(null,options.config,trial), s, recording, defaults, playback, cursor, disposed=false;
    // A full configuration replacement or stopReplay() keeps this binding.
    let projection=trial;
    function recordSkills() {
      if (trial || !A.skillLibrary || !A.practice || s.archivedInput) return;
      const library=A.libraryFor(config);
      if (!slotRules(recording.rules) && !config.slots.some(id=>library.ability(id)) &&
          !matches(config,library).length &&
          !Object.values(config.learnedRoutes).includes(false) && !recording.commands.at(-1)?.patch?.learnedRoutes) return;
      if (!modernRules(recording.rules)) {
        const legacy={guided:false,focus:true};
        Object.assign(recording.config,legacy);
        for (const row of recording.commands) if (row.config) Object.assign(row.config,legacy);
      }
      const protocol=s.legacyFocus ? 6 : s.legacyMotion ? 9 : s.legacySkills ? 12 :
        version(recording.rules)>=18 ? 20 : version(recording.rules)>=15 ? 17 : version(recording.rules)===14 ? 14 : 13;
      recording.rules=withVersion(recording.rules,protocol);
      if (projection?.admission) recording.admission=projection.admission;
      addSkills(recording.skills ??= {},config,protocol,library);
    }
    function start(map,seed,settings,setup,reverted=false,source=null) {
      if (s) A.trialDelivery?.reset?.(s);
      s = initial(map,seed,setup);
      if (trial) s.trialId=trial.id;
      config = settings;
      s.guided = config.guided;
      // Keep the original read-only baseline even if another game loads a new
      // catalog. Only a standalone tape needs every flag materialized.
      defaults = A.routeDefaults(config.mode);
      const snapshot = {};
      for (const key of Object.keys(config)) {
        if (key==='learnedRoutes') {
          const off=Object.entries(config[key]).filter(([,on])=>!on);
          if (off.length) snapshot[key]=Object.fromEntries(off);
          continue;
        }
        snapshot[key] = key === 'routes' ? A.routeChanges(null,config) : config[key];
      }
      const protocol = source?.rules || rules(!recording,config.guided || !config.focus);
      if (!modernRules(protocol) && !Object.hasOwn(source?.config || {},'guided')) {
        delete snapshot.guided;
        delete snapshot.focus;
      }
      recording = {schema,rules:protocol,seed,duration:0,map:clone(map),config:clone(snapshot),commands:[]};
      if (trial) recording.schema='arena-trial/1';
      if (source && version(protocol)<15)
        Object.defineProperty(s,'legacyMelee',{value:true});
      if (source && version(protocol)>=15 && version(protocol)<18)
        Object.defineProperty(s,'stepInOnly',{value:true});
      if (source && version(protocol)>=4 && version(protocol)<=9)
        Object.defineProperty(s,'legacyMotion',{value:true});
      if (source && version(protocol)>=4 && version(protocol)<=6)
        Object.defineProperty(s,'legacyFocus',{value:true});
      // A continued v4/5 or v7/8 take can add learned slots later. It
      // will be saved as v6 or v9 and must use that same skill behavior.
      if (source && (s.legacyMotion || version(protocol)===12))
        Object.defineProperty(s,'legacySkills',{value:true});
      if (!trial) controlPolicy.set(s,source && (s.legacySkills || version(protocol)===13) ? false : recording);
      // Earlier formats predate learned paths. Even an all-body approval
      // must leave historical button edges and focus windows unchanged.
      if (source && !slotRules(protocol)) Object.defineProperty(s,'archivedInput',{value:true,configurable:true});
      recordSkills();
      if (setup) recording.setup = clone(setup);
      if (reverted) { s.resetWarning = layoutWarning; recording.revertedSetup = true; }
      playback = null;
      cursor = 0;
    }
    // A reset starts a fresh live take with today's timing. Keep the caller's
    // loadout and optional layout, never the prior take's clock policy.
    function reset({mapId = s?.mapId,seed = s?.seed ?? C.policy.seed,keepTargets=false}={}) {
      if (disposed) return s;
      const preset = s?.practiceId;
      const map = A.maps.find(m => m.id === mapId) || A.maps.find(m => m.id === 'city-07') || A.maps[0];
      let setup, reverted = false;
      if (keepTargets && s?.mapId === map.id) {
        try { setup = retrySetup(map,s); }
        catch { reverted = true; }
      }
      projection=trial;
      start(A.validateMap(map),integer(seed) ? seed >>> 0 : C.policy.seed,settings(null,config,projection),setup,reverted);
      if (preset) practice(preset);
      return s;
    }
    // The event log keeps the originally pressed keys. Live references
    // follow the equipped abilities, including a queued physical opener.
    function rebind(slots) {
      const opener=s.action ?? s.queue[0];
      if (s.practiceId || !(s.practiceCast?.learned || s.vines || opener?.learnedPaths?.length ||
          A.airStepWindow(s,config)) || !preserveMotion(s)) return false;
      for (const e of [s.action,...s.queue]) if (e?.abilityId && slots.includes(e.abilityId))
        e.slot=slots.indexOf(e.abilityId);
      for (const source of [s.practiceCast,...(s.vines || []).map(v=>v.source)])
        for (const edge of source?.used || []) edge.slot=slots.indexOf(edge.id);
      return true;
    }
    function apply(row,prepared) {
      switch (row.type) {
        case 'move':
          s.move = {x:row.x,y:row.y};
          if (row.x || row.y) delete s.idleReturn;
          return true;
        case 'press': {
          const ok=s.practiceId ? A.practice.press(s,config,row.slot) : A.input(s,config,row.slot);
          if (ok) delete s.idleReturn;
          return ok;
        }
        case 'practice':
          return A.practice.equip(s,config,row.id);
        case 'configure': {
          const next = prepared || settings(row.patch ? config : null,row.patch || row.config,projection);
          // Changing the eligible set cannot revive a partly played prefix.
          // Focus and the cooldown for future commitments leave it intact.
          const toggled=row.patch?.learnedRoutes;
          const revised = config.guided && (!row.patch ||
            Object.keys(row.patch).some(key => !['focus','cooldown','learnedRoutes'].includes(key)));
          const swapped = row.patch?.slots && config.guided && next.guided && config.mode===next.mode &&
            next.slots.every(id=>config.slots.includes(id)) && config.slots.every(id=>next.slots.includes(id)) &&
            rebind(next.slots);
          if (toggled) for (const a of [s.action,...s.queue]) {
            if (a?.learnedPaths) a.learnedPaths=a.learnedPaths.filter(id=>toggled[id]!==false);
          }
          if (!swapped && (config.mode !== next.mode || config.slots.some((v,i) => next.slots[i] !== v) ||
              config.guided !== next.guided || revised))
            s.history.length = 0;
          config = next;
          s.guided = config.guided;
          if (s.practiceId && revised) A.practice.equip(s,config,null);
          if (revised || toggled) {
            A.trialDelivery?.revise?.(s,config);
            if (s.vines || s.practiceCast?.learned && s.practiceCast.delivery!=='trial')
              A.practice.revise(s,config);
          }
          recordSkills();
          return config;
        }
        case 'place': {
          if (!A.canPlace(s,row.x,row.y)) {
            emit(s,'rejected',s.targets.length >= 64 ? '人偶已达 64 个' : '请选择街区内无障碍、离其他人偶至少 20 像素的空地');
            return null;
          }
          const id = 'target-' + (++s.targetSeq);
          const target = A.entity(id,row.x,row.y,A.targetRadius,'target',row.tags);
          s.targets.push({...target,enemyId:'training-dummy',placementId:null});
          emit(s,'place','已放置人偶',{targetId:id});
          return id;
        }
        case 'remove': {
          const index = s.targets.findIndex(t => t.id === row.id);
          if (index < 0) return false;
          s.targets.splice(index,1);
          if (s.shape?.targetId === row.id) s.shape = null;
          emit(s,'remove','已移除人偶',{targetId:row.id});
          return true;
        }
        case 'tag': {
          const entity = row.id === s.player.id ? s.player : s.targets.find(t => t.id === row.id);
          if (!entity) return false;
          entity.tags[row.tag] = row.value;
          if (row.tag === 'tag:invulnerable' && row.value && s.shape?.targetId === row.id) s.shape = null;
          return true;
        }
        case 'resetTargets':
          if (s.shape?.targetId) s.shape = null;
          s.targets = A.spawn(s.map).targets.map(t => ({...t,id:'target-' + (++s.targetSeq)}));
          emit(s,'resetTargets','已恢复场地的初始人偶');
          return true;
      }
    }
    function command(type,fields={},prepared) {
      if (disposed) return false;
      const row = {at:s.clock,type,...fields};
      if (!trial) recording.commands.push(row);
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
      // A stop (including natural completion) hands control back on the SAME
      // take. Appended commands must use its original timing for replay. Use
      // reset() to begin a new live take, or replay() to load another policy.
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
        if (A.libraryFor(config)?.ability(id) && A.gate(config,id).ok) live.add(id);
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
      const next = settings(config,patch,projection), delta = changes(config,next);
      // A continued native take keeps its original wire format until it
      // first acquires learned controls. Verify before appending that edit.
      if (projection?.admission && !recording.admission &&
          (delta.learnedRoutes || delta.slots?.some(id=>projection.library.ability(id))))
        verifyCatalog(projection.admission);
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
      if (trial || playback || !A.practice || (id !== null && !A.practice.canEquip(config,id))) return false;
      if ((s.practiceId ?? null) === id) return true;
      if (!slotRules(recording.rules)) recording.rules=withVersion(recording.rules,
        s.legacyFocus ? 5 : s.legacyMotion ? 8 : version(recording.rules)>=18 ? 19 : version(recording.rules)>=15 ? 16 : 11);
      return command('practice',id===null ? {id} : {id,signature:A.practice.signature(A.practice.find(id))});
    }
    if (trial) start(A.validateMap(options.map),options.seed,config,options.setup);
    else reset(options);
    const game={
      get state() { return s; },
      get config() { return config; },
      get library() { return A.libraryFor(config); },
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
        for (let n = 0; n < ticks && !disposed && !s.paused; n++) {
          const {x,y}=s.player, tick=s.tick;
          advance(s,config);
          // Sample resolved motion once. An input clock can advance during
          // focus or hit stop without advancing the actor's world clock.
          if (s.tick!==tick) A.bodyMotion?.step(s,x,y);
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
        verify(!trial);
        const {tape,projection:scope} = readTape(raw);
        projection=scope;
        start(tape.map,tape.seed,settings(null,tape.config,projection),tape.setup,tape.revertedSetup,tape);
        playback = tape;
        s.replaying = true;
        playDue();
        return s;
      }
    };
    if (!trial) return game;
    return {game,dispose() {
      if (disposed) return;
      reset();
      disposed=s.paused=true;
    }};
  }
  function createTrial(live,plan) {
    if (!plan?.ok || !plan.library || !Array.isArray(plan.slots) || plan.slots.length!==3)
      throw Error(plan?.errors?.join('，') || '试招方案无效');
    const {map,seed}=live.state;
    let setup;
    try { setup=retrySetup(map,live.state); }
    catch { throw Error('试招人偶布置与场地冲突，请调整后重试'); }
    const {focus,window,cooldown}=live.config, weights={...live.config.weights};
    for (const id of plan.path) {
      const family=C.abilities.find(row=>row.id===id && row.kind==='body');
      if (family && !A.weightTotal(live.config,id))
        for (const outcome of family.outcomes) weights[outcome]=C.policy.weights[outcome];
    }
    return create({map,seed,setup,config:{guided:true,mode:'free',tier:plan.tier,slots:plan.slots,
      focus,window,cooldown,weights}}, {id:plan.id,library:plan.library});
  }
  Object.assign(A,{create:options=>create(options),createTrial,validateTape,migratePreAdmissionTape,admissionLabel,
    emit,preserveMotion,recordApproach,Hz:C.policy.Hz});
})();
